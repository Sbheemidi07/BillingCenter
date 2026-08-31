package edge.capabilities.billing.dto
uses edge.jsonmapper.JsonProperty
uses java.util.Date
uses edge.capabilities.currency.dto.AmountDTO

/**
 * Information about payment.
 */
class PaymentDTO {
  
  @JsonProperty  
  var _paymentDate : Date as PaymentDate
  
  @JsonProperty
  var _amount : AmountDTO as Amount
}
