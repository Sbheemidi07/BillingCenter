package edge.capabilities.billing.dto
uses edge.capabilities.currency.dto.AmountDTO
uses edge.jsonmapper.JsonProperty

/**
 * Payment Schedule for a policy
 */
class PolicyPaymentScheduleDTO {
  
  /**
   * All invoice items belonging to the policy.
   */
  @JsonProperty
  var _invoiceItems : InvoiceItemDTO[] as InvoiceItems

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

}
