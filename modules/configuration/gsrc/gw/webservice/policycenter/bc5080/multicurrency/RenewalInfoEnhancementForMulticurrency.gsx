package gw.webservice.policycenter.bc5080.multicurrency

uses entity.BillingInstruction
uses gw.api.locale.DisplayKey
uses gw.api.system.BCLoggerCategory
uses gw.api.web.policy.NewPolicyUtil
uses gw.api.webservice.exception.EntityStateException
uses gw.webservice.policycenter.bc5080.entity.types.complex.PCNewAccountInfo
uses gw.webservice.policycenter.bc5080.entity.types.complex.RenewalInfo

/**
 * Defines behavior for the 910 API version of the WSDL entity that specifies
 * the data used to create a {@link Renewal Renewal} billing instruction.
 */
@Export
enhancement RenewalInfoEnhancementForMulticurrency : RenewalInfo {

  function populateNewSplinterPolicyRenewalInfo(mainPolicyPeriodInGroup: PolicyPeriod) {
    this.PriorPolicyNumber = mainPolicyPeriodInGroup.PolicyNumber
    this.PriorTermNumber = mainPolicyPeriodInGroup.TermNumber - 1
  }

  function executeRenewalBIMulticurrencyAware(final mainPolicyPeriodForSplinter: PolicyPeriod = null) : BillingInstruction {
    if (this.isMulticurrencyBillingInstruction(mainPolicyPeriodForSplinter)) {
      return processMulticurrencyRenewalBI(mainPolicyPeriodForSplinter)
    }

    return this.executedRenewalBISupplier()
  }

  function executedRenewalBISupplierMulticurrencyAware(final mainPolicyPeriodForSplinter: PolicyPeriod, final priorMainPeriod: PolicyPeriod): NewPlcyPeriodBI {
    this.throwBadIdentifierExceptionIfPolicyPeriodAlreadyExistsCurrencyAware(this.CurrencyValue)
    var bi = createRenewalBI(mainPolicyPeriodForSplinter, priorMainPeriod)
    if (this.isRenewalOrRewriteBIForCoinsuranceOrLayering(bi)) {
      bi.NewPolicyPeriod.TermNumber = this.TermNumber
    }
    this.initializeBillingInstruction(bi)
    bi.execute()
    return bi
  }

  function toRenewalForPreviewMulticurrencyAware(ownerAccountInfo : PCNewAccountInfo,
                                                 overridingPayerInfo : PCNewAccountInfo,
                                                 final mainPolicyPeriodForSplinter: PolicyPeriod = null) : NewPlcyPeriodBI {
    if (this.isMulticurrencyBillingInstruction(mainPolicyPeriodForSplinter)) {
      //Must create accounts prior to initialization code, if they don't exist yet
      this.setupAccountForPreview(this.AccountNumber, ownerAccountInfo)
      this.setupAccountForPreview(this.AltBillingAccountNumber, overridingPayerInfo)

      return processMulticurrencyRenewalBI(mainPolicyPeriodForSplinter)
    }

    return this.toRenewalForPreview(ownerAccountInfo, overridingPayerInfo)
  }

  function findPriorPolicyPeriodMulticurrencyAware() : PolicyPeriod {
    final var priorPeriod = this.findMainPeriodInCurrencyGroupOrSinglePeriodByPublicIDOrPolicyNumber(this.PCPolicyPublicID, this.TermNumberToFind, this.PolicyNumberToFind, true)
    if (priorPeriod != null && priorPeriod.Archived) {
      throw new EntityStateException(
          DisplayKey.get('Webservice.Error.OperationNotPermittedOnArchivedPolicyPeriod')
      )
    }
    if (priorPeriod != null) {
      // ensure writable...
      return gw.transaction.Transaction.Current.add(priorPeriod)
    }
    return null
  }

  protected function processMulticurrencyRenewalBI(final mainPolicyPeriodForSplinter: PolicyPeriod): NewPlcyPeriodBI {
    var allChargeInfos = this.ChargeInfos.copy()
    var mainPriorPolicyNumber = this.PolicyNumberToFind
    final var priorMainPeriod = this.findPriorPolicyPeriodMulticurrencyAware()
    //we need to track the primary billing instruction and its currency value...
    //...as we'll be modifying values on this info object to recursively call executedRenewalBISupplierSingleCurrency()...
    //...for each currency in the ChargeInfos array
    var primaryBI = mainPolicyPeriodForSplinter == null ?
        this.createAndExecutePrimaryBIForNewPeriodMulticurrencyAware(\->
            executedRenewalBISupplierMulticurrencyAware(mainPolicyPeriodForSplinter, priorMainPeriod), allChargeInfos) :
        mainPolicyPeriodForSplinter.NewPeriodBI
    //now that we've executed the primary BI we can do the same for all the other currencies
    this.createAndExecuteSecondaryBIsForNewPeriodMulticurrencyAware(\ ->
        executedRenewalBISupplierMulticurrencyAware(mainPolicyPeriodForSplinter ?: primaryBI.NewPolicyPeriod, priorMainPeriod), primaryBI.PolicyPeriod, mainPriorPolicyNumber, allChargeInfos)
    //return the primary BI since the BillingAPI expects that to be the one returned
    return primaryBI
  }

  private function createRenewalBI(final mainPolicyPeriodForSplinter: PolicyPeriod, priorMainPeriod: PolicyPeriod) : NewPlcyPeriodBI {
    var bi : NewPlcyPeriodBI
    if (priorMainPeriod == null) { // new renewal
      BCLoggerCategory.BILLING_API.info("Could not find prior policy period ${this.PolicyNumberToFind}-${this.TermNumberToFind}. Creating New Renewal.")
      bi = createNewPolicyBIInternal(mainPolicyPeriodForSplinter)
      this.initPolicyPeriodBIInternal(bi) // can occur after populate when no prior period...
    } else {
      BCLoggerCategory.BILLING_API.info("Renewing policy period ${this.PolicyNumberToFind}-${this.TermNumberToFind}.")
      bi = makeRenewalBIInternal(priorMainPeriod, mainPolicyPeriodForSplinter)
    }
    return bi
  }

  private function createNewPolicyBIInternal(final mainPolicyPeriodForSplinter: PolicyPeriod) : NewRenewal {
    final var owningAccount = this.findOwnerAccount()
    return NewPolicyUtil.createNewRenewal(
        owningAccount, this.createPolicyPeriodMulticurrencyAware(owningAccount, mainPolicyPeriodForSplinter), this.TermNumber)
  }

  private function makeRenewalBIInternal(final priorPeriod : PolicyPeriod, final mainPolicyPeriodForSplinter: PolicyPeriod) : Renewal {
    final var ownerAccount = this.findOwnerAccount()

    final var renewalBI = (priorPeriod.Currency != this.CurrencyValue)
        ? NewPolicyUtil.createCurrencyChangeRenewal(ownerAccount, priorPeriod, mainPolicyPeriodForSplinter, true)
        : NewPolicyUtil.createRenewal(priorPeriod, mainPolicyPeriodForSplinter, true)
    this.initPolicyPeriodBIInternal(renewalBI) // must precede populate when prior period exists...
    this.populateIssuanceInfo(renewalBI.NewPolicyPeriod)
    return renewalBI
  }

}