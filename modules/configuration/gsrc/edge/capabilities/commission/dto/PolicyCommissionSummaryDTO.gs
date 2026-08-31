package edge.capabilities.commission.dto

uses edge.capabilities.currency.dto.AmountDTO
uses edge.jsonmapper.JsonProperty

class PolicyCommissionSummaryDTO {

  @JsonProperty
  var _paid : AmountDTO as Paid

  @JsonProperty
  var _notPaid : AmountDTO as NotPaid

  @JsonProperty
  var _totalCommission : AmountDTO as TotalCommission

  @JsonProperty
  var _totalPremium : AmountDTO as TotalPremium

  @JsonProperty
  var _primaryProducer : PolicyProducerDTO as PrimaryProducer

  @JsonProperty
  var _secondaryProducer : PolicyProducerDTO as SecondaryProducer

  @JsonProperty
  var _referrerProducer : PolicyProducerDTO as ReferrerProducer

}
