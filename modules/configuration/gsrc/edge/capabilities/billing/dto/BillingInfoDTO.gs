package edge.capabilities.billing.dto
uses edge.capabilities.billing.dto.PaymentGroupDetailsDTO
uses edge.jsonmapper.JsonProperty

class BillingInfoDTO {

  /**
   * A collection of payment groups making up this billing info
   */
  @JsonProperty
  var _paymentGroups : PaymentGroupDetailsDTO[] as PaymentGroups
}
