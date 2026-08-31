package gw.webservice.policycenter.bc5080.coinsurance

uses gw.webservice.policycenter.bc5080.entity.types.complex.BillingInstructionInfo
uses gw.webservice.policycenter.bc5080.entity.types.complex.IssuePolicyInfo
uses gw.webservice.policycenter.bc5080.entity.types.complex.PCPolicyPeriodInfo

@Export
enhancement PCPolicyPeriodInfoEnhancementForCoinsurance : PCPolicyPeriodInfo {

  property get InstructionForPolicyPeriodProgram(): boolean {
    if (this typeis IssuePolicyInfo) {
      return this.InstructionForCoinsuranceAgreement or this.InstructionForRiskLayer
    }

    if (this typeis BillingInstructionInfo) {
      return this.ChargeInfos.hasMatch(\cInfo -> cInfo.CIAgreementFixedID != null or cInfo.LayerFixedID != null)
    }

    return false
  }

}
