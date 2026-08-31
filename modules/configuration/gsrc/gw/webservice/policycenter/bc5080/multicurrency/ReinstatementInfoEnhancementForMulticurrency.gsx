package gw.webservice.policycenter.bc5080.multicurrency

uses gw.webservice.policycenter.bc5080.BillingInstructionInfoMethods
uses gw.webservice.policycenter.bc5080.entity.types.complex.ReinstatementInfo

/**
 * Defines behavior for the 910 API version of the WSDL entity that specifies
 * the data used to create a {@link Reinstatement Reinstatement} billing
 * instruction.
 */
@Export
enhancement ReinstatementInfoEnhancementForMulticurrency : ReinstatementInfo {

  function executeReinstatementBISupplierMulticurrencyAware(): Reinstatement {
    if (this.isMulticurrencyBillingInstruction()) {
      //execute for all policies in the matching currency group (if one exists)
      // and return the primary policy period public ID
      return this.createAndExecuteBIsForExistingPeriodMulticurrencyAware(\ periodForCurrency -> executedReinstatementBISupplierMulticurrencyAware(periodForCurrency), false) as Reinstatement
    }

    return this.executedReinstatementBISupplier()
  }

  function executedReinstatementBISupplierMulticurrencyAware(periodForCurrency: PolicyPeriod): Reinstatement {
    var bi = createReinstatementBI(periodForCurrency)
    this.initializeBillingInstruction(bi)
    bi.execute()
    return bi
  }

  function toReinstatementForPreviewMulticurrencyAware(): Reinstatement {
    if (this.isMulticurrencyBillingInstruction()) {
      //execute for all policies in the matching currency group (if one exists)
      // and return the primary policy period public ID
      return this.createAndExecuteBIsForExistingPeriodMulticurrencyAware(\ periodForCurrency -> {
        final var bi = createReinstatementBI(periodForCurrency)
        this.initializeBillingInstruction(bi)
        return bi
      }, false, true) as Reinstatement
    }

    return this.toReinstatementForPreview()
  }

  private function createReinstatementBI(policyPeriod: PolicyPeriod) : Reinstatement {
    this.throwBadIdentifierExceptionIfPolicyPeriodIsNull(policyPeriod)
    final var bi = new Reinstatement(policyPeriod.Currency)
    policyPeriod = bi.Bundle.add(policyPeriod)
    BillingInstructionInfoMethods.assignOfferNumberToPolicyPeriodIfNotNull(policyPeriod, this.OfferNumber)
    bi.AssociatedPolicyPeriod = policyPeriod
    return bi
  }

}
