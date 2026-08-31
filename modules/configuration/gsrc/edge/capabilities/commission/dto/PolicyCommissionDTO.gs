package edge.capabilities.commission.dto

uses edge.capabilities.currency.dto.AmountDTO
uses edge.jsonmapper.JsonProperty

class PolicyCommissionDTO {

  @JsonProperty
  var _policy : String as Policy

  @JsonProperty
  var _productCode : String as ProductCode

  @JsonProperty
  var _producerCode : String as ProducerCode

  @JsonProperty
  var _producerName : String as ProducerName

  @JsonProperty
  var _producerRole : String as ProducerRole

  @JsonProperty
  var _paid : AmountDTO as Paid

  @JsonProperty
  var _notPaid : AmountDTO as NotPaid

  @JsonProperty
  var _totalCommission : AmountDTO as TotalCommission

  @JsonProperty
  var _policyNumber : String as PolicyNumber

  @JsonProperty
  var _termNumber : int as TermNumber

}
