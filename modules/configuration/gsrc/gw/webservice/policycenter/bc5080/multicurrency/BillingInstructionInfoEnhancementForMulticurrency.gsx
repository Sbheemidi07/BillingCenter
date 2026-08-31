package gw.webservice.policycenter.bc5080.multicurrency

uses gw.api.locale.DisplayKey
uses gw.api.webservice.exception.BadIdentifierException
uses gw.lang.reflect.ReflectUtil
uses gw.webservice.policycenter.bc5080.entity.anonymous.elements.PolicyChangeInfo_PrimaryNamedInsuredContact
uses gw.webservice.policycenter.bc5080.entity.types.complex.BillingInstructionInfo
uses gw.webservice.policycenter.bc5080.entity.types.complex.IssuePolicyInfo
uses gw.webservice.policycenter.bc5080.entity.types.complex.PolicyChangeInfo
uses gw.webservice.policycenter.bc5080.entity.types.complex.RenewalInfo
uses gw.webservice.policycenter.bc5080.entity.types.complex.RewriteInfo
uses typekey.Currency

@Export
enhancement BillingInstructionInfoEnhancementForMulticurrency : BillingInstructionInfo {

  function isMulticurrencyBillingInstruction(mainPolicyPeriodForSplinter: PolicyPeriod = null): boolean {
    if (mainPolicyPeriodForSplinter != null) {
      return true
    }

    var chargesToCurrencyMap = this.ChargeInfos.partition(\cInfo -> cInfo.$TypeInstance.CurrencyValue)
    if (chargesToCurrencyMap.Keys.Count > 1) {
      return true
    }

    var mainPolicyPeriodForInstruction = this
        .findMainPeriodInCurrencyGroupOrSinglePeriodByPublicIDOrPolicyNumber(this.PCPolicyPublicID, this.TermNumber, this.PolicyNumber, true)
    if (mainPolicyPeriodForInstruction != null and mainPolicyPeriodForInstruction.PolicyPeriodCurrencyGroup != null) {
      return true
    }

    if (this typeis IssuePolicyInfo) {
      return (mainPolicyPeriodForInstruction != null and mainPolicyPeriodForInstruction.Currency != this.CurrencyValue) or
          (chargesToCurrencyMap.Keys.HasElements and chargesToCurrencyMap.Keys.first() != this.CurrencyValue)
    }

    return mainPolicyPeriodForInstruction != null and
        chargesToCurrencyMap.Keys.hasMatch(\cInfoCurrency -> cInfoCurrency != mainPolicyPeriodForInstruction.Currency)
  }

  function populateNewSplinterPolicyBillingInstructionInfo(mainPolicyPeriodInGroup: PolicyPeriod) {
    this.Description = mainPolicyPeriodInGroup.NewPeriodBI?.Description
    this.OfferNumber = mainPolicyPeriodInGroup.OfferNumber
    this.DepositRequirement = mainPolicyPeriodInGroup.NewPeriodBI?.DepositRequirement?.toString()
  }

  protected function createAndExecuteBIsForExistingPeriodMulticurrencyAware(final biSupplier: block(mainPeriod: PolicyPeriod): ExistingPlcyPeriodBI,
                                                                            allowNewSplinterCreation: boolean,
                                                                            forPreview: boolean = false): ExistingPlcyPeriodBI {
    //if there is no main period, this method call will throw a bad identifier exception, we can't process a policy change without at least the primary new policy period BI
    var mainPeriod = this.findMainPeriodInCurrencyGroupOrSinglePeriodByPublicIDOrPolicyNumber(this.PCPolicyPublicID, this.TermNumber, this.PolicyNumber)
    if (mainPeriod.Bundle == null or mainPeriod.Bundle.ReadOnly) {
      mainPeriod = gw.transaction.Transaction.Current.add(mainPeriod)
    }
    var mainPolicyNumber = mainPeriod.PolicyNumber
    var mainCurrency = mainPeriod.Currency
    var mainPeriodCurrencyGroup = mainPeriod.PolicyPeriodCurrencyGroup

    var executedInstructions = new ArrayList<ExistingPlcyPeriodBI>()
    //partition all of the ChargeInfos by currency so we can loop through and create a BI for each currency code found
    final var chargesToCurrencyMap = this.ChargeInfos.partition(\cInfo -> cInfo.$TypeInstance.CurrencyValue)
    //because some existing period changes may be zero-dollar transactions while updating data on the policy period object itself...
    //...we need to union all of the existing settlement currencies with any new currencies in the message...
    //...and then execute a BI for each of those currencies
    var allEligibleCurrencies = (mainPeriodCurrencyGroup == null
        ? chargesToCurrencyMap.Keys.union({mainCurrency})
        : chargesToCurrencyMap.Keys.union(mainPeriodCurrencyGroup.findAllCurrenciesInGroupBundleSensitive().toList())
    )
    for (eachEligibleCurrency in allEligibleCurrencies) {
      var policyNumberToFind = eachEligibleCurrency != mainCurrency
          ? mainPolicyNumber.concat("-").concat(eachEligibleCurrency.Code)
          : mainPolicyNumber
      var periodForEligibleCurrency = eachEligibleCurrency == mainCurrency
          ? mainPeriod
          : this.findByPolicyPublicIDOrPolicyNumberCurrencyAware(this.PCPolicyPublicID, this.TermNumber, policyNumberToFind, eachEligibleCurrency)
      //if this is not the main period currency, we may need to create a new policy period first (if this is a newly added currency)
      if (allowNewSplinterCreation and eachEligibleCurrency != mainCurrency and periodForEligibleCurrency == null) {
        if (forPreview) {
          periodForEligibleCurrency = previewNewSplinterCurrencyBI(mainPeriod, eachEligibleCurrency)
        } else {
          periodForEligibleCurrency = executeNewSplinterCurrencyBI(mainPeriod, eachEligibleCurrency)
        }
      } else if (periodForEligibleCurrency == null) {
        var message = (this.PCPolicyPublicID != null)
            ? DisplayKey.get("Webservice.Error.CannotFindMatchingPolicyPeriodByPCPolicyPublicID", this.PCPolicyPublicID, policyNumberToFind, this.TermNumber)
            : DisplayKey.get("Webservice.Error.CannotFindMatchingPolicyPeriod", policyNumberToFind, this.TermNumber)

        throw new BadIdentifierException(message)
      }

      this.PolicyNumber = policyNumberToFind
      //now filter the charges by currency for execution
      var chargeInfosForEligibleCurrency = chargesToCurrencyMap.get(eachEligibleCurrency)
      if (chargeInfosForEligibleCurrency != null and chargeInfosForEligibleCurrency.HasElements) {
        this.setChargeInfos(chargeInfosForEligibleCurrency)
      } else {
        this.setChargeInfos({})
      }
      //invoke the method to execute the billing instruction
      executedInstructions.add(biSupplier(periodForEligibleCurrency))
    }
    //return the executed instruction for the main period
    return executedInstructions.singleWhere(\elt -> elt.AssociatedPolicyPeriod == mainPeriod)
  }

  private function executeNewSplinterCurrencyBI(mainPolicyPeriodInGroup: PolicyPeriod, newSplinterCurrency: Currency): PolicyPeriod {
    var periodToReturn = createNewSplinterPolicyForNewlyAddedCurrencyOnExistingPolicy(mainPolicyPeriodInGroup, newSplinterCurrency).NewPolicyPeriod
    if (periodToReturn.Bundle == null or periodToReturn.Bundle.ReadOnly) {
      periodToReturn = gw.transaction.Transaction.Current.add(periodToReturn)
    }

    var periodsInCurrencyGroup = periodToReturn.PolicyPeriodCurrencyGroup.findPolicyPeriodsBundleSensitive()
    return periodsInCurrencyGroup.firstWhere(\elt -> elt.New and elt.Currency == newSplinterCurrency)
  }

  private function previewNewSplinterCurrencyBI(mainPolicyPeriodInGroup: PolicyPeriod, newSplinterCurrency: Currency): PolicyPeriod {
    var periodToReturn = createNewSplinterPolicyForNewlyAddedCurrencyOnExistingPolicy(mainPolicyPeriodInGroup, newSplinterCurrency, true).NewPolicyPeriod
    if (periodToReturn.Bundle == null or periodToReturn.Bundle.ReadOnly) {
      periodToReturn = gw.transaction.Transaction.Current.add(periodToReturn)
    }

    var periodsInCurrencyGroup = periodToReturn.PolicyPeriodCurrencyGroup.findPolicyPeriodsBundleSensitive()
    return periodsInCurrencyGroup.firstWhere(\elt -> elt.New and elt.Currency == newSplinterCurrency)
  }

  private function createNewSplinterPolicyForNewlyAddedCurrencyOnExistingPolicy(mainPolicyPeriodInGroup: PolicyPeriod,
                                                                                newCurrency: Currency,
                                                                                forPreview: boolean = false): NewPlcyPeriodBI {
    var reflectPrimaryNamedInsuredContact = ReflectUtil.getProperty(this, PolicyChangeInfo#PrimaryNamedInsuredContact.PropertyInfo.Name) as PolicyChangeInfo_PrimaryNamedInsuredContact
    if (mainPolicyPeriodInGroup.isRewriteTermBundleSensitive()) {
      var newRewriteInfo = new RewriteInfo()
      //PCPolicyPeriodInfo
      newRewriteInfo.populateNewSplinterPolicyPCPolicyPeriodInfo(mainPolicyPeriodInGroup, newCurrency)
      //BillingInstructionInfo
      newRewriteInfo.populateNewSplinterPolicyBillingInstructionInfo(mainPolicyPeriodInGroup)
      //PolicyChangeInfo
      newRewriteInfo.populateNewSplinterPolicyPolicyChangeInfo(mainPolicyPeriodInGroup, reflectPrimaryNamedInsuredContact)
      //IssuePolicyInfo
      newRewriteInfo.populateNewSplinterPolicyIssuePolicyInfo(mainPolicyPeriodInGroup, newCurrency)
      //RenewalInfo
      newRewriteInfo.populateNewSplinterPolicyRenewalInfo(mainPolicyPeriodInGroup)
      return forPreview ? newRewriteInfo.toRewriteForPreviewMulticurrencyAware(null, null, mainPolicyPeriodInGroup) : newRewriteInfo.executeRewriteBIMulticurrencyAware(mainPolicyPeriodInGroup)
    }

    if (mainPolicyPeriodInGroup.isRenewalTermBundleSensitive()) {
      var newRenewalInfo = new RenewalInfo()
      //PCPolicyPeriodInfo
      newRenewalInfo.populateNewSplinterPolicyPCPolicyPeriodInfo(mainPolicyPeriodInGroup, newCurrency)
      //BillingInstructionInfo
      newRenewalInfo.populateNewSplinterPolicyBillingInstructionInfo(mainPolicyPeriodInGroup)
      //PolicyChangeInfo
      newRenewalInfo.populateNewSplinterPolicyPolicyChangeInfo(mainPolicyPeriodInGroup, reflectPrimaryNamedInsuredContact)
      //IssuePolicyInfo
      newRenewalInfo.populateNewSplinterPolicyIssuePolicyInfo(mainPolicyPeriodInGroup, newCurrency)
      //RenewalInfo
      newRenewalInfo.populateNewSplinterPolicyRenewalInfo(mainPolicyPeriodInGroup)
      return forPreview ?  newRenewalInfo.toRenewalForPreviewMulticurrencyAware(null, null, mainPolicyPeriodInGroup) : newRenewalInfo.executeRenewalBIMulticurrencyAware(mainPolicyPeriodInGroup) as NewPlcyPeriodBI
    }

    var newIssuanceInfo = new IssuePolicyInfo()
    //PCPolicyPeriodInfo
    newIssuanceInfo.populateNewSplinterPolicyPCPolicyPeriodInfo(mainPolicyPeriodInGroup, newCurrency)
    //BillingInstructionInfo
    newIssuanceInfo.populateNewSplinterPolicyBillingInstructionInfo(mainPolicyPeriodInGroup)
    //PolicyChangeInfo
    newIssuanceInfo.populateNewSplinterPolicyPolicyChangeInfo(mainPolicyPeriodInGroup, reflectPrimaryNamedInsuredContact)
    //IssuePolicyInfo
    newIssuanceInfo.populateNewSplinterPolicyIssuePolicyInfo(mainPolicyPeriodInGroup, newCurrency)
    return forPreview ? newIssuanceInfo.toIssuanceForPreviewMulticurrencyAware(null, null, mainPolicyPeriodInGroup) : newIssuanceInfo.executeIssuanceBIMulticurrencyAware(mainPolicyPeriodInGroup)
  }
}
