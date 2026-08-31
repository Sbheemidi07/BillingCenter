package edge.capabilities.billing.dto
uses edge.jsonmapper.JsonProperty

/**
 * Billing summary for a policy.
 */
class PolicyBillingSummaryDTO {
  
  /**
   * All unpaid invoices for a policy.
   */
  @JsonProperty
  var _unpaidInvoices : InvoiceDTO[] as UnpaidInvoices

}
