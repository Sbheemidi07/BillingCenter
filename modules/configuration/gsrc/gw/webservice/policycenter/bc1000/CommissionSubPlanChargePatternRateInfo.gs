package gw.webservice.policycenter.bc1000

uses gw.xml.ws.annotation.WsiExportable

uses java.math.BigDecimal

@WsiExportable( "http://guidewire.com/bc/ws/gw/webservice/policycenter/bc1000/CommissionSubPlanChargePatternRateInfo" )
@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
final class CommissionSubPlanChargePatternRateInfo {
  var _rate              : BigDecimal          as Rate
  var _role              : PolicyRole  as Role
  var _chargePatternCode : String              as ChargePatternCode

  construct() {}

  construct(commissionSubPlanChargePatternRate : CommissionSubPlanChargePatternRate) {
    this.Rate               = commissionSubPlanChargePatternRate.Rate
    this.Role               = commissionSubPlanChargePatternRate.Role
    this.ChargePatternCode  = commissionSubPlanChargePatternRate.ChargePattern.ChargeCode
  }


}