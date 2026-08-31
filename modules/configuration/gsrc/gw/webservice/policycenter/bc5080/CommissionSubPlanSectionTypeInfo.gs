package gw.webservice.policycenter.bc5080

uses gw.xml.ws.annotation.WsiExportable

uses java.math.BigDecimal

@WsiExportable( "http://guidewire.com/bc/ws/gw/webservice/policycenter/bc5080/CommissionSubPlanSectionTypeInfo" )
@Export
final class CommissionSubPlanSectionTypeInfo {
  var _rate : BigDecimal as Rate
  var _role : PolicyRole as Role
  var _sectionType : SectionType as SectionType

  construct() {}

  construct(cmsnSubPlanSectionRate : CommissionSubPlanSectionRate) {
    this.Role = cmsnSubPlanSectionRate.Role
    this.Rate = cmsnSubPlanSectionRate.Rate
    this.SectionType = cmsnSubPlanSectionRate.SectionType
  }
}