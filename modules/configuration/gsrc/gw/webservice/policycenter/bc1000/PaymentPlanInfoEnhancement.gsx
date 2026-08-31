package gw.webservice.policycenter.bc1000

uses gw.payment.PaymentInstrumentFilters
uses gw.webservice.policycenter.bc1000.entity.types.complex.PaymentPlanInfo

@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
enhancement PaymentPlanInfoEnhancement : PaymentPlanInfo {
  function copyPaymentPlanInfo(plan : PaymentPlan){
    this.copyPlanCurrencyInfo(plan)
    this.Reporting = plan.Reporting
    this.AllowedPaymentMethods = PaymentInstrumentFilters
        .accountDetailsPaymentInstrumentFilter.map(\ paymentMethod -> paymentMethod.Code)
    this.InvoiceFrequency = plan.Periodicity.Code
    this.BillDateOrDueDateBilling = plan.PolicyLevelBillingBillDateOrDueDateBilling.Code
  }
}
