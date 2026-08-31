package edge.capabilities.billing.dto
uses edge.jsonmapper.JsonProperty
uses edge.capabilities.currency.dto.AmountDTO

/**
 * Breakdown to several "lines" for an invoice.
 */
class InvoiceBreakdownDTO {

  @JsonProperty  
  var _premium : AmountDTO as Premium
  
  @JsonProperty
  var _charges : AmountDTO as Charges
  
  @JsonProperty
  var _taxes : AmountDTO as Taxes

}
