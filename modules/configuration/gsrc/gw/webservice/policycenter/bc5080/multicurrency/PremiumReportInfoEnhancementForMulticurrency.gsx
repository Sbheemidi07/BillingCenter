package gw.webservice.policycenter.bc5080.multicurrency

uses gw.webservice.policycenter.bc5080.entity.types.complex.PremiumReportInfo

/**
 * Defines behavior for the 910 API version of the WSDL entity that specifies
 * the data used to create a {@link PremiumReportBI PremiumReport}
 * billing instruction.
 */
@Export
enhancement PremiumReportInfoEnhancementForMulticurrency : PremiumReportInfo {

  function executePremiumReportBIMulticurrencyAware(): PremiumReportBI {
    if (this.isMulticurrencyBillingInstruction()) {
      //execute for all policies in the matching currency group (if one exists)
      // and return the primary policy period public ID
      return this.createAndExecuteBIsForExistingPeriodMulticurrencyAware(\ periodForCurrency -> executedPremiumReportBISupplierMulticurrencyAware(periodForCurrency), false) as PremiumReportBI
    }

    return this.executedPremiumReportBISupplier()
  }

  function executedPremiumReportBISupplierMulticurrencyAware(periodForCurrency: PolicyPeriod): PremiumReportBI {
    var bi = createPremiumReportBI(periodForCurrency)
    this.initializeBillingInstruction(bi)
    bi.execute()
    return bi
  }

  function toPremiumReportForPreviewMulticurrencyAware(): PremiumReportBI {
    if (this.isMulticurrencyBillingInstruction()) {
      //execute for all policies in the matching currency group (if one exists)
      // and return the primary policy period public ID
      return this.createAndExecuteBIsForExistingPeriodMulticurrencyAware(\ periodForCurrency -> {
        final var bi = createPremiumReportBI(periodForCurrency)
        this.initializeBillingInstruction(bi)
        return bi
      }, false) as PremiumReportBI
    }

    return this.toPremiumReportForPreview()
  }

  private function createPremiumReportBI(policyPeriod: PolicyPeriod) : PremiumReportBI {
    this.throwBadIdentifierExceptionIfPolicyPeriodIsNull(policyPeriod)
    final var bi = new PremiumReportBI(policyPeriod.Currency)
    bi.AssociatedPolicyPeriod = policyPeriod
    bi.PeriodStartDate = this.AuditPeriodStartDate.toCalendar().Time
    bi.PeriodEndDate = this.AuditPeriodEndDate.toCalendar().Time
    bi.PaymentReceived = this.PaymentReceived
    return bi
  }

}
