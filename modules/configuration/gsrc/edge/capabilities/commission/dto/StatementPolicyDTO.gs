package edge.capabilities.commission.dto

uses edge.capabilities.currency.dto.AmountDTO
uses edge.jsonmapper.JsonProperty

class StatementPolicyDTO {

  @JsonProperty
  var _policyNumber : String as PolicyNumber

  @JsonProperty
  var _termNumber: int as TermNumber

  @JsonProperty
  var _account : String as Account

  @JsonProperty
  var _accountNumber : String as AccountNumber

  @JsonProperty
  var _earnedItems : String as EarnedItems

  @JsonProperty
  var _commission : AmountDTO as Commission

}
