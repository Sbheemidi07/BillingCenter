package edge.capabilities.commission.dto

uses edge.capabilities.currency.dto.AmountDTO
uses edge.jsonmapper.JsonProperty
uses java.math.BigDecimal
uses java.util.Date

class CommissionDTO {

  @JsonProperty
  var _date : Date as Date

  @JsonProperty
  var _type : String as Type

  @JsonProperty
  var _charge : String as Charge

  @JsonProperty
  var _basis : AmountDTO as Basis

  @JsonProperty
  var _rate : BigDecimal as Rate

  @JsonProperty
  var _amount : AmountDTO as Amount

  @JsonProperty
  var _policy : String as Policy

}
