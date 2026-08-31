package gw.webservice.policycenter.bc5080.multicurrency

uses gw.api.locale.DisplayKey
uses gw.api.web.policy.NewPolicyUtil
uses gw.api.webservice.exception.BadIdentifierException
uses gw.webservice.policycenter.bc5080.entity.types.complex.PCNewAccountInfo
uses gw.webservice.policycenter.bc5080.entity.types.complex.RewriteInfo

@Export
enhancement RewriteInfoEnhancementForMulticurrency : RewriteInfo {

  function executeRewriteBIMulticurrencyAware(mainPolicyPeriodForSplinter: PolicyPeriod = null): Rewrite {
    if (this.isMulticurrencyBillingInstruction(mainPolicyPeriodForSplinter)) {
      return processMulticurrencyRewriteBI(mainPolicyPeriodForSplinter)
    }

    return this.executedRewriteBISupplier()
  }

  function executedRewriteBISupplierMulticurrencyAware(final mainPolicyPeriodForSplinter: PolicyPeriod, final priorMainPeriod: PolicyPeriod): Rewrite {
    this.throwBadIdentifierExceptionIfPolicyPeriodAlreadyExistsCurrencyAware(this.CurrencyValue)
    var bi = createRewriteBI(mainPolicyPeriodForSplinter, priorMainPeriod)
    this.initializeBillingInstruction(bi)
    bi.execute()
    return bi
  }

  function toRewriteForPreviewMulticurrencyAware(ownerAccountInfo : PCNewAccountInfo,
                                                 overridingPayerInfo : PCNewAccountInfo,
                                                 final mainPolicyPeriodForSplinter: PolicyPeriod = null) : Rewrite {
    if (this.isMulticurrencyBillingInstruction(mainPolicyPeriodForSplinter)) {
      //Must create accounts prior to initialization code, if they don't exist yet
      this.setupAccountForPreview(this.AccountNumber, ownerAccountInfo)
      this.setupAccountForPreview(this.AltBillingAccountNumber, overridingPayerInfo)

      return processMulticurrencyRewriteBI(mainPolicyPeriodForSplinter)
    }

    return this.toRewriteForPreview(ownerAccountInfo, overridingPayerInfo)
  }

  protected function processMulticurrencyRewriteBI(final mainPolicyPeriodForSplinter: PolicyPeriod): Rewrite {
    var allChargeInfos = this.ChargeInfos.copy()
    var mainPriorPolicyNumber = this.PolicyNumberToFind
    final var priorMainPeriod = this.findPriorPolicyPeriodMulticurrencyAware()
    //we need to track the primary billing instruction and its currency value...
    //...as we'll be modifying values on this info object to recursively call executedRewriteBISupplierSingleCurrency()...
    //...for each currency in the ChargeInfos array
    var primaryBI = mainPolicyPeriodForSplinter == null ?
        this.createAndExecutePrimaryBIForNewPeriodMulticurrencyAware(\->
            executedRewriteBISupplierMulticurrencyAware(mainPolicyPeriodForSplinter, priorMainPeriod), allChargeInfos) as Rewrite :
        mainPolicyPeriodForSplinter.NewPeriodBI as Rewrite
    //now that we've executed the primary BI we can do the same for all the other currencies
    this.createAndExecuteSecondaryBIsForNewPeriodMulticurrencyAware(\ ->
        executedRewriteBISupplierMulticurrencyAware(mainPolicyPeriodForSplinter ?: primaryBI.NewPolicyPeriod, priorMainPeriod), primaryBI.PolicyPeriod, mainPriorPolicyNumber, allChargeInfos)
    //return the primary BI since the BillingAPI expects that to be the one returned
    return primaryBI
  }

  private function createRewriteBI(final mainPolicyPeriodForSplinter: PolicyPeriod, final priorMainPeriod: PolicyPeriod) : Rewrite {
    if (priorMainPeriod == null) {
      throw new BadIdentifierException(
          DisplayKey.get("Webservice.Error.CannotFindMatchingPolicyPeriod",
              this.PriorPolicyNumber?:this.PolicyNumber,
              this.PriorTermNumber?:(this.TermNumber - 1)))
    }

    final var bi = (priorMainPeriod.Currency != this.CurrencyValue)
        ? NewPolicyUtil.createCurrencyChangeRewrite(this.findOwnerAccount(), priorMainPeriod, mainPolicyPeriodForSplinter, true)
        : NewPolicyUtil.createRewrite(priorMainPeriod, mainPolicyPeriodForSplinter, true)
    this.initPolicyPeriodBIInternal(bi) // must precede populate when prior period exists...
    this.populateIssuanceInfo(bi.NewPolicyPeriod)
    return bi
  }

}