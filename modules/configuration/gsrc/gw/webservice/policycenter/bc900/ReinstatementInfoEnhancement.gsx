package gw.webservice.policycenter.bc900

uses gw.webservice.policycenter.bc900.entity.types.complex.ReinstatementInfo

uses java.lang.*

/**
 * Defines behavior for the 900 API version of the WSDL entity that specifies
 * the data used to create a {@link entity.Reinstatement Reinstatement} billing
 * instruction.
 */
@Export
@gw.lang.Deprecated(:value="900 inter-app integration packages will be removed in BC11.", :version="BC 10.0.0")
enhancement ReinstatementInfoEnhancement : ReinstatementInfo {
  function executeReinstatementBI(): BillingInstruction {
    return executedReinstatementBISupplier()
  }

  /**
   * @deprecated Since 9.0.1. Use {@link #executeReinstatementBI()} instead.
   * @return
   */
  @java.lang.Deprecated
  function execute() : String {
    return executeReinstatementBI().PublicID
  }

  private function createReinstatementBI() : Reinstatement {
    var policyPeriod = this.findPolicyPeriod()
    final var bi = new Reinstatement(policyPeriod.Currency)
    policyPeriod = bi.Bundle.add(policyPeriod)
    BillingInstructionInfoMethods.assignOfferNumberToPolicyPeriodIfNotNull(policyPeriod, this.OfferNumber)
    bi.AssociatedPolicyPeriod = policyPeriod
    return bi
  }

  function toReinstatementForPreview() : Reinstatement {
    final var bi = createReinstatementBI()
    this.initializeBillingInstruction(bi)
    return bi
  }

  function executedReinstatementBISupplier(): Reinstatement {
    var bi = createReinstatementBI()
    this.initializeBillingInstruction(bi)
    bi.execute()
    return bi
  }
}
