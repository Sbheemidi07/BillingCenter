package gw.webservice.policycenter.bc5080

uses gw.xml.ws.annotation.WsiExportable

uses java.math.BigDecimal

@WsiExportable( "http://guidewire.com/bc/ws/gw/webservice/policycenter/bc5080/PolicyCommissionRateInfo" )
@Export
final class PolicyCommissionRateInfo {
  var _rate         : BigDecimal      as Rate
  var _role         : PolicyRole      as Role
  var _policyNumber : String          as PolicyNumber
  var _termNumber   : int             as TermNumber
  var _CommissionSubPlanSections  : CommissionSubPlanSectionTypeInfo[]        as CommissionSubPlanSections

  construct() {}

  construct(policyCommission: PolicyCommission) {
    this.Role = policyCommission.Role
    this.Rate = policyCommission.CmsnPlanOverridePercentage ?: policyCommission.CommissionSubPlan.getBaseRate(_role)
    this.PolicyNumber = policyCommission.PolicyPeriod.PolicyNumber
    this.TermNumber = policyCommission.PolicyPeriod.TermNumber
    this.CommissionSubPlanSections  = policyCommission.CommissionSubPlan.CommissionSubPlanSectionRates.map( \ commissionSection -> new CommissionSubPlanSectionTypeInfo(commissionSection))
  }

  construct(subPlanRateInfo: CommissionSubPlanRateInfo, policyNumber: String, termNumber: int) {
    this.Role = subPlanRateInfo.Role
    this.Rate = subPlanRateInfo.Rate
    this.PolicyNumber = policyNumber
    this.TermNumber = termNumber
  }

}