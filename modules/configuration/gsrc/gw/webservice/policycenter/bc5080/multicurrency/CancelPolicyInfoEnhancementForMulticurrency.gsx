package gw.webservice.policycenter.bc5080.multicurrency

uses gw.webservice.policycenter.bc5080.entity.types.complex.CancelPolicyInfo

/**
 * Defines behavior for the 910 API version of the WSDL entity that specifies
 * the data used to create a {@link Cancellation Cancellation} billing
 * instruction.
 */
@Export
enhancement CancelPolicyInfoEnhancementForMulticurrency : CancelPolicyInfo {

  function executeCancellationBIMulticurrencyAware(): Cancellation {
    if (this.isMulticurrencyBillingInstruction()) {
      //execute for all policies in the matching currency group (if one exists)
      // and return the primary policy period public ID
      return this.createAndExecuteBIsForExistingPeriodMulticurrencyAware(\ periodForCurrency -> executedCancellationBISupplierMulticurrencyAware(periodForCurrency), false) as Cancellation
    }

    return this.executedCancellationBISupplier()
  }

  function executedCancellationBISupplierMulticurrencyAware(periodForCurrency: PolicyPeriod): Cancellation {
    var bi = createCancellationBI(periodForCurrency)
    this.initializeBillingInstruction(bi)
    bi.execute()
    return bi
  }

  function toCancellationForPreviewMulticurrencyAware(): Cancellation {
    if (this.isMulticurrencyBillingInstruction()) {
      //execute for all policies in the matching currency group (if one exists)
      // and return the primary policy period public ID
      return this.createAndExecuteBIsForExistingPeriodMulticurrencyAware(\ periodForCurrency -> {
        final var bi = createCancellationBI(periodForCurrency)
        this.initializeBillingInstruction(bi)
        return bi
      }, false) as Cancellation
    }

    return this.toCancellationForPreview()
  }

  private function createCancellationBI(policyPeriod: PolicyPeriod) : Cancellation {
    this.throwBadIdentifierExceptionIfPolicyPeriodIsNull(policyPeriod)
    final var cancellation = new Cancellation(policyPeriod.Currency)
    cancellation.AssociatedPolicyPeriod = policyPeriod
    cancellation.CancellationType = CancellationType.get(this.CancellationType)
    cancellation.CancellationReason = this.CancellationReason
    // cancellation.EffectiveDate this is auto set to the posted date
    cancellation.SpecialHandling = SpecialHandling.get(this.SpecialHandling.Code)
    return cancellation
  }

}
