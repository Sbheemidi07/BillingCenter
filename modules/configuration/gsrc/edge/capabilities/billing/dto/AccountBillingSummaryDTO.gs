package edge.capabilities.billing.dto
uses edge.capabilities.billing.dto.InvoiceDTO
uses edge.capabilities.billing.dto.PaymentDTO
uses java.lang.String
uses edge.jsonmapper.JsonProperty

/**
 * Information about account billing summary for the account.
 */
class AccountBillingSummaryDTO {
  
  /**
   * All active (payable) invoices for the account. Only Billed and Due invoices are present here.
   */
  @JsonProperty
  var _activeInvoices : InvoiceDTO[] as ActiveInvoices
  
  /**
   * Next billable invoice if any. This invoice is not payable yet.
   */
  @JsonProperty
  var _nextInvoice : InvoiceDTO as  NextInvoice
  
  /** Last payment received. */
  @JsonProperty
  var _lastPayment : PaymentDTO as LastPayment
  
  /** Payment groups with responsive payment method. */
  @JsonProperty
  var _manualPayPaymentGroups : String[] as ManualPayPaymentGroups
}
