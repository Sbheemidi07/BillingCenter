package gw.rest.ext.bc.billing.v1.account.policy.policyperiod

uses gw.rest.core.bc.billing.v1.account.policy.policyperiod.IPaymentPlanChangeRestExtensions
uses gw.invoice.InvoiceItemFilter

uses java.util.function.Predicate

@Export
class PaymentPlanChangeRestExtensionsImpl implements IPaymentPlanChangeRestExtensions {

  override function getFilter(invoiceItemFilterType : InvoiceItemFilterType, includeDownPaymentInvoiceItems : boolean) : Predicate<InvoiceItem> {
    return InvoiceItemFilter.getFilter(invoiceItemFilterType, includeDownPaymentInvoiceItems)
  }

}