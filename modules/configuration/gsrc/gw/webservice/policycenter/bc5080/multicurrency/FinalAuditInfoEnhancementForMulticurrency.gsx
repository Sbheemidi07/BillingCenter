package gw.webservice.policycenter.bc5080.multicurrency

uses gw.webservice.policycenter.bc5080.entity.types.complex.FinalAuditInfo

/**
 * Defines behavior for the 910 API version of the WSDL entity that specifies
 * the data used to create a final {@link Audit Audit} billing
 * instruction.
 */
@Export
enhancement FinalAuditInfoEnhancementForMulticurrency : FinalAuditInfo {

  function executeFinalAuditBIMulticurrencyAware(): Audit {
    if (this.isMulticurrencyBillingInstruction()) {
      //execute for all policies in the matching currency group (if one exists)
      // and return the primary policy period public ID
      return this.createAndExecuteBIsForExistingPeriodMulticurrencyAware(\ periodForCurrency -> executedFinalAuditBISupplierMulticurrencyAware(periodForCurrency), false) as Audit
    }

    return this.executedFinalAuditBISupplier()
  }

  function executedFinalAuditBISupplierMulticurrencyAware(periodForCurrency: PolicyPeriod): Audit {
    var bi = createFinalAuditBI(periodForCurrency)
    bi.FinalAudit = true
    bi.TotalPremium = false
    this.initializeBillingInstruction(bi)
    bi.execute()
    return bi
  }

  function toFinalAuditForPreviewMulticurrencyAware(): Audit {
    if (this.isMulticurrencyBillingInstruction()) {
      //execute for all policies in the matching currency group (if one exists)
      // and return the primary policy period public ID
      return this.createAndExecuteBIsForExistingPeriodMulticurrencyAware(\ periodForCurrency -> {
        final var bi = createFinalAuditBI(periodForCurrency)
        this.initializeBillingInstruction(bi)
        return bi
      }, false) as Audit
    }

    return this.toFinalAuditForPreview()
  }

  private function createFinalAuditBI(policyPeriod: PolicyPeriod) : Audit {
    this.throwBadIdentifierExceptionIfPolicyPeriodIsNull(policyPeriod)
    final var bi = new Audit(policyPeriod.Currency)
    bi.AssociatedPolicyPeriod = policyPeriod
    return bi
  }

}
