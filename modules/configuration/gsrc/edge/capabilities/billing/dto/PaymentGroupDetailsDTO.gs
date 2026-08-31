package edge.capabilities.billing.dto
uses edge.capabilities.billing.dto.PaymentInstrumentSummaryDTO
uses edge.capabilities.billing.dto.ScheduleTermDTO
uses java.lang.String
uses edge.capabilities.billing.dto.InvoiceSummaryDTO
uses edge.capabilities.currency.dto.AmountDTO
uses edge.jsonmapper.JsonProperty

/**
 * Data transfer object for a payment group.
 */
class PaymentGroupDetailsDTO {
  /**
   * Internal payment group id.
   */
  @JsonProperty
  var _internalId : String as InternalId
  
  /**
   * User-friendly name for the payment group.
   */
  @JsonProperty
  var _displayName : String as DisplayName
  
  /**
   * Policies related to this payment group.
   */
  @JsonProperty
  var _relatedPolicies : String[] as RelatedPolicies  
  
  /**
   * Schedule terms for this payment group. Contains terms for all the payments in
   * this payment group. It also can contain one-time payments represented by 
   * schedule terms with periodicity set to "once".
   */
  @JsonProperty
  var _scheduleTerms : ScheduleTermDTO[] as ScheduleTerms;
  
  /**
   * Summary of all pending and current invoices.
   */
  @JsonProperty
  var _invoiceSummary : InvoiceSummaryDTO[] as InvoiceSummary
  
  /**
   * User-friendly description of payment instrument (for automatic renewals).
   */
  @JsonProperty
  var _paymentInstrumentSummary : PaymentInstrumentSummaryDTO as PaymentInstrumentSummary

  /**
   * Current payment instrument (for automatic renewals).
   */
  @JsonProperty
  var _paymentInstrument : PaymentInstrumentDTO as PaymentInstrument

  /**
   * Total value to be paid on the policy
   */
  @JsonProperty
  var _totalValue : AmountDTO as TotalValue

  /**
   * Amount paid on the policy to date
   */
  @JsonProperty
  var _paidAmount : AmountDTO as PaidAmount

  /**
   * Amount remaining to be paid on the policy
   */
  @JsonProperty
  var _balance : AmountDTO as Balance

  /**
   * Periodicity of Invoice Stream
   */
  @JsonProperty
  var _periodicity : String as Periodicity
}
