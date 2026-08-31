package gw.webservice.policycenter.bc5080.multicurrency

uses gw.api.locale.DisplayKey
uses gw.api.web.policy.NewPolicyUtil
uses gw.api.webservice.exception.BadIdentifierException
uses gw.webservice.policycenter.bc5080.entity.anonymous.elements.BillingInstructionInfo_ChargeInfos
uses gw.webservice.policycenter.bc5080.entity.types.complex.IssuePolicyInfo
uses gw.webservice.policycenter.bc5080.entity.types.complex.PCNewAccountInfo
uses gw.webservice.policycenter.bc5080.entity.types.complex.RenewalInfo
uses typekey.Currency

@Export
enhancement IssuePolicyInfoEnhancementForMulticurrency : IssuePolicyInfo {

  function populateNewSplinterPolicyIssuePolicyInfo(mainPolicyPeriodInGroup: PolicyPeriod, newCurrency: Currency) {
    this.AccountNumber = mainPolicyPeriodInGroup.OwnerAccount.AccountNumber
    this.PaymentPlanPublicId = mainPolicyPeriodInGroup.PaymentPlan.PublicID
    this.ModelDate = mainPolicyPeriodInGroup.BoundDate?.XmlDateTime
    this.AssignedRisk = mainPolicyPeriodInGroup.AssignedRisk
    this.UWCompanyCode = mainPolicyPeriodInGroup.UWCompany?.Code
    this.BillingMethodCode = mainPolicyPeriodInGroup.BillingMethod?.Code
    this.ProductCode = mainPolicyPeriodInGroup.Policy.LOBCode?.Code
    var primaryProducerCode = mainPolicyPeriodInGroup.PrimaryProducerCode
    for (eachActivePolicyCommission in mainPolicyPeriodInGroup.ActivePolicyCommissionsForAllRoles) {
      if (primaryProducerCode != null and eachActivePolicyCommission.ProducerCode == primaryProducerCode) {
        this.ProducerCodeOfRecordId = primaryProducerCode.PublicID
      } else {
        this.addAdditionalProducerCodeInfo(eachActivePolicyCommission.Role.Code, eachActivePolicyCommission.ProducerCode.PublicID)
      }
    }
    this.AltBillingAccountNumber = mainPolicyPeriodInGroup.OverridingPayerAccount?.AccountNumber
    this.Currency = newCurrency.Code
    this.HasScheduledFinalAudit = mainPolicyPeriodInGroup.ClosureStatus == TC_OPENLOCKED and mainPolicyPeriodInGroup.CloseDate == null
    this.InvoiceStreamId = mainPolicyPeriodInGroup.OverridingInvoiceStream?.PublicID
  }

  function executeIssuanceBIMulticurrencyAware(final mainPolicyPeriodForSplinter: PolicyPeriod = null) : Issuance {
    if (this.isMulticurrencyBillingInstruction(mainPolicyPeriodForSplinter)) {
      return processMulticurrencyIssuanceBI(mainPolicyPeriodForSplinter)
    }

    return this.executedIssuanceBISupplier()
  }

  function executedIssuanceBISupplierMulticurrencyAware(final mainPolicyPeriodForSplinter: PolicyPeriod): Issuance {
    var bi = createNewPolicyBIInternal(mainPolicyPeriodForSplinter)
    this.initPolicyPeriodBIInternal(bi)
    this.initializeBillingInstruction(bi)
    bi.execute()
    return bi
  }

  /**
   * Try to find a match using the publicID (assuming publicID is not null).
   * If a match is found, the Policy Period already exists. Otherwise, create the new Policy Period
   */
  function createPolicyPeriodMulticurrencyAware(final ownerAccount: Account, final mainPolicyPeriodForSplinter: PolicyPeriod) : PolicyPeriod {
    this.throwBadIdentifierExceptionIfPolicyPeriodAlreadyExistsCurrencyAware(this.CurrencyValue)
    var period = mainPolicyPeriodForSplinter != null
        ? mainPolicyPeriodForSplinter.createSplinterPolicyPeriodForCurrency(ownerAccount, this.CurrencyValue)
        : new PolicyPeriod(this.CurrencyValue)
    var policy = period.Policy
    if (policy == null) {
      policy = new Policy(period.Currency)
      policy.addToPolicyPeriods(period)
    }
    period = this.populateIssuanceInfo(period)
    return period
  }

  function toIssuanceForPreviewMulticurrencyAware(ownerAccountInfo : PCNewAccountInfo,
                                                  overridingPayerInfo : PCNewAccountInfo,
                                                  final mainPolicyPeriodForSplinter: PolicyPeriod = null) : Issuance {
    if (this.isMulticurrencyBillingInstruction(mainPolicyPeriodForSplinter)) {
      //Preview Accounts need to be created prior to the creation of the policy period, if they doesn't exist yet
      this.setupAccountForPreview(this.AccountNumber, ownerAccountInfo)
      this.setupAccountForPreview(this.AltBillingAccountNumber, overridingPayerInfo)

      return processMulticurrencyIssuanceBI(mainPolicyPeriodForSplinter)
    }

    return this.toIssuanceForPreview(ownerAccountInfo, overridingPayerInfo)
  }

  protected function createAndExecutePrimaryBIForNewPeriodMulticurrencyAware(final primaryBISupplier: block(): NewPlcyPeriodBI,
                                                                             final allChargeInfos: List<BillingInstructionInfo_ChargeInfos>): NewPlcyPeriodBI {
    //first query to see if a main period for this instruction already exists
    //if one already exists, we want to just treat all the charges as secondary billing instructions...
    //...as though they came through with the primary BI
    var mainPeriod = this.findMainPeriodInCurrencyGroupOrSinglePeriodByPublicIDOrPolicyNumber(this.PCPolicyPublicID, this.TermNumber, this.PolicyNumber, true)
    if (mainPeriod != null and mainPeriod.Currency == this.CurrencyValue) {
      var message = (this.PCPolicyPublicID != null)
          ? DisplayKey.get("Webservice.Error.PolicyPeriodExists", this.PCPolicyPublicID)
          : DisplayKey.get("Webservice.Error.PolicyPeriodExistsPolicyAndTermNumber", this.PolicyNumber, this.TermNumber)
      throw new BadIdentifierException(message)
    }

    if (mainPeriod != null) {
      var mainPeriodBI = mainPeriod.NewPeriodBI
      if (mainPeriodBI.Bundle == null or mainPeriodBI.Bundle.ReadOnly) {
        mainPeriodBI = gw.transaction.Transaction.Current.add(mainPeriodBI)
      }
      return mainPeriodBI
    }

    //partition all of the ChargeInfos by currency so we can loop through and create a BI for each currency code found
    var chargesToCurrencyMap = allChargeInfos.partition(\cInfo -> cInfo.$TypeInstance.CurrencyValue)
    //first we need to create the policy period for the primary currency
    //if there are ChargeInfos for that currency, use them; otherwise just create an empty policy period
    var chargeInfosForPrimaryCurrency = chargesToCurrencyMap.get(this.CurrencyValue)
    if (chargeInfosForPrimaryCurrency != null and chargeInfosForPrimaryCurrency.HasElements) {
      this.setChargeInfos(chargeInfosForPrimaryCurrency)
    } else {
      this.setChargeInfos({})
    }
    return primaryBISupplier()
  }

  protected function createAndExecuteSecondaryBIsForNewPeriodMulticurrencyAware(final secondaryBISupplier: block(): NewPlcyPeriodBI,
                                                                                mainPeriod: PolicyPeriod,
                                                                                final mainPriorPolicyNumber: String,
                                                                                final allChargeInfos: List<BillingInstructionInfo_ChargeInfos>) {
    var mainPolicyNumber = mainPeriod.PolicyNumber
    //partition all of the ChargeInfos by currency so we can loop through and create a BI for each currency code found, other than the primary currency
    var chargesToCurrencyMap = allChargeInfos.partition(\cInfo -> cInfo.$TypeInstance.CurrencyValue)
    //now filter the remaining ChargeInfos by everything but the primary currency and execute one at a time
    chargesToCurrencyMap.retainWhereKeys(\currency -> currency != mainPeriod.Currency)
    if (chargesToCurrencyMap.Keys.HasElements) {
      chargesToCurrencyMap.eachKeyAndValue(\currency, chargeInfosForCurrencyCode -> {
        //need to set the correct currency and charge infos for each instruction, to respect currency silos
        this.setCurrency(currency.Code)
        //need to update the policy number value(s) to ensure uniqueness
        this.PolicyNumber = mainPolicyNumber.concat("-").concat(currency.Code)
        //and make sure it doesn't already exist
        checkForExistingPeriodOfSameCurrency()
        if (this typeis RenewalInfo and mainPriorPolicyNumber != null) {
          this.PriorPolicyNumber = mainPriorPolicyNumber
        }
        this.setChargeInfos(chargeInfosForCurrencyCode)
        secondaryBISupplier()
      })
    } else if (not mainPeriod.New) {
      //process an empty BI for just the currency specified on this info object
      //need to update the policy number value(s) to ensure uniqueness
      this.PolicyNumber = mainPolicyNumber.concat("-").concat(this.Currency)
      //and make sure it doesn't already exist
      checkForExistingPeriodOfSameCurrency()
      if (this typeis RenewalInfo and mainPriorPolicyNumber != null) {
        this.PriorPolicyNumber = mainPriorPolicyNumber
      }
      this.setChargeInfos({})
      secondaryBISupplier()
    }
  }

  protected function processMulticurrencyIssuanceBI(final mainPolicyPeriodForSplinter: PolicyPeriod): Issuance {
    //we need to track the primary billing instruction and its currency value...
    //...as we'll be modifying values on this info object to recursively call executedIssuanceBISupplierSingleCurrency()...
    //...for each currency in the ChargeInfos array
    var allChargeInfos = this.ChargeInfos.copy()
    var primaryBI = mainPolicyPeriodForSplinter == null ?
        this.createAndExecutePrimaryBIForNewPeriodMulticurrencyAware(\->
            executedIssuanceBISupplierMulticurrencyAware(mainPolicyPeriodForSplinter), allChargeInfos) as Issuance :
        mainPolicyPeriodForSplinter.NewPeriodBI as Issuance
    //now that we've executed the primary BI we can do the same for all the other currencies
    this.createAndExecuteSecondaryBIsForNewPeriodMulticurrencyAware(\ ->
        executedIssuanceBISupplierMulticurrencyAware(mainPolicyPeriodForSplinter ?: primaryBI.NewPolicyPeriod), primaryBI.PolicyPeriod, null, allChargeInfos)
    //return the primary BI since the BillingAPI expects that to be the one returned
    return primaryBI
  }

  private function checkForExistingPeriodOfSameCurrency() {
    var existingPeriodForSameCurrency = this.findByPolicyPublicIDOrPolicyNumberCurrencyAware(this.PCPolicyPublicID, this.TermNumber, this.PolicyNumber, this.CurrencyValue)
    if (existingPeriodForSameCurrency != null) {
      var message = (this.PCPolicyPublicID != null)
          ? DisplayKey.get("Webservice.Error.PolicyPeriodExists", this.PCPolicyPublicID)
          : DisplayKey.get("Webservice.Error.PolicyPeriodExistsPolicyAndTermNumber", this.PolicyNumber, this.TermNumber)
      throw new BadIdentifierException(message)
    }
  }

  private function createNewPolicyBIInternal(final mainPolicyPeriodForSplinter: PolicyPeriod) : Issuance {
    var ownerAccount = this.findOwnerAccount()
    return NewPolicyUtil.createIssuance(
        ownerAccount, createPolicyPeriodMulticurrencyAware(ownerAccount, mainPolicyPeriodForSplinter))
  }

}
