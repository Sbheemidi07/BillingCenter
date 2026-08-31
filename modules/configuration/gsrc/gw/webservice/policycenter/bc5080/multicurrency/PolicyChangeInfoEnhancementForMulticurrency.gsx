package gw.webservice.policycenter.bc5080.multicurrency

uses gw.webservice.policycenter.bc5080.entity.anonymous.elements.PolicyChangeInfo_PrimaryNamedInsuredContact
uses gw.webservice.policycenter.bc5080.entity.types.complex.PolicyChangeInfo

/**
 * Defines behavior for the 910 API version of the WSDL entity that specifies
 * the data used to create a {@link PolicyChange PolicyChange} billing
 * instruction.
 */
@Export
enhancement PolicyChangeInfoEnhancementForMulticurrency : PolicyChangeInfo {

  function populateNewSplinterPolicyPolicyChangeInfo(mainPolicyPeriodInGroup: PolicyPeriod,
                                                     pniContactInfo: PolicyChangeInfo_PrimaryNamedInsuredContact) {
    this.JurisdictionCode = mainPolicyPeriodInGroup.RiskJurisdiction.Code
    this.PeriodStart = mainPolicyPeriodInGroup.PolicyPerEffDate.XmlDateTime
    this.PeriodEnd = mainPolicyPeriodInGroup.PolicyPerExpirDate.XmlDateTime
    this.PrimaryNamedInsuredContact = pniContactInfo
  }

  function executePolicyChangeBIMulticurrencyAware(): PolicyChange {
    if (this.isMulticurrencyBillingInstruction()) {
      //execute for all policies in the matching currency group (if one exists)
      // and return the primary policy period public ID
      return this.createAndExecuteBIsForExistingPeriodMulticurrencyAware(\ periodForCurrency -> executedChangeBISupplierMulticurrencyAware(periodForCurrency), true) as PolicyChange
    }

    return this.executedChangeBISupplier()
  }

  function executedChangeBISupplierMulticurrencyAware(periodForCurrency: PolicyPeriod): PolicyChange {
    var bi = createChangeBI(periodForCurrency)
    this.initializeBillingInstruction(bi)
    bi.execute()
    return bi
  }

  function toPolicyChangeForPreviewMulticurrencyAware(): PolicyChange {
    if (this.isMulticurrencyBillingInstruction()) {
      //execute for all policies in the matching currency group (if one exists)
      // and return the primary policy period public ID
      return this.createAndExecuteBIsForExistingPeriodMulticurrencyAware(\ periodForCurrency -> {
        var bi = createChangeBI(periodForCurrency)
        this.initializeBillingInstruction(bi)
        return bi
      }, true, true) as PolicyChange
    }

    return this.toPolicyChangeForPreview()
  }

  private function createChangeBI(policyPeriod: PolicyPeriod) : PolicyChange {
    this.throwBadIdentifierExceptionIfPolicyPeriodIsNull(policyPeriod)
    var bi = new PolicyChange(policyPeriod.Currency)
    policyPeriod = bi.Bundle.add( policyPeriod )
    this.populateChangeInfo(policyPeriod)
    return bi
  }


}