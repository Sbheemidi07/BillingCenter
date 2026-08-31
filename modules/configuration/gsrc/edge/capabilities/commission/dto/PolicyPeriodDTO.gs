package edge.capabilities.commission.dto

uses edge.jsonmapper.JsonProperty
uses java.util.Date

class PolicyPeriodDTO {

  @JsonProperty
  var _publicID : String as PublicID

  @JsonProperty
  var _policyNumber: String as PolicyNumber

  @JsonProperty
  var _termNumber: int as TermNumber

  @JsonProperty
  var _description : String as Description

  @JsonProperty
  var _isInForce : Boolean as IsInForce

  @JsonProperty
  var _effectiveDate : Date as EffectiveDate

  @JsonProperty
  var _expirationDate : Date as ExpirationDate

}
