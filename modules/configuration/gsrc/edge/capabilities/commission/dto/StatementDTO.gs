package edge.capabilities.commission.dto

uses edge.capabilities.currency.dto.AmountDTO
uses edge.jsonmapper.JsonProperty
uses java.util.Date

class StatementDTO {

  @JsonProperty
  var _date : Date as Date

  @JsonProperty
  var _statement : String as Statement

  @JsonProperty
  var _payment : AmountDTO as Payment

  @JsonProperty
  var _netAmount : AmountDTO as NetAmount

  @JsonProperty
  var _balance : AmountDTO as Balance

  @JsonProperty
  var _type : String as Type

}
