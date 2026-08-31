package edge.capabilities.commission.dto

uses edge.jsonmapper.JsonProperty
uses java.math.BigDecimal

class PolicyProducerDTO {

  @JsonProperty
  var _producerCode : String as ProducerCode

  @JsonProperty
  var _producerName : String as ProducerName

  @JsonProperty
  var _commissionPlan : String as CommissionPlan

  @JsonProperty
  var _standardCommissionRate : BigDecimal as StandardCommissionRate

}
