package gw.web.policy.billingapiwizard

uses gw.api.system.database.SequenceUtil
uses gw.api.system.server.ServerUtil
uses gw.webservice.policycenter.bc5080.entity.types.complex.BillingInstructionInfo
uses gw.webservice.policycenter.bc5080.entity.anonymous.elements.BillingInstructionInfo_ChargeInfos

/**
 * An enhancement library for working with the following wizards:
 * {@link pcf.NewPolicyBillingAPIWizard}
 * {@link pcf.PolicyChangeBillingAPIWizard}
 * {@link pcf.RenewPolicyBillingAPIWizard}
 */
@Export
enhancement BillingInstructionInfoBillingAPIWizardEnhancement : BillingInstructionInfo {

  function syncBasicPolicyInfo(helper : BillingInstructionBillingAPIWizardHelper) {
    startSyncBasicPolicyInfo(helper)
    ChargeInfoBillingAPIWizardUtil.getChargeInfos(helper).each(\c -> {
      var element = new BillingInstructionInfo_ChargeInfos()
      element.$TypeInstance = c
      this.ChargeInfos.add(element)
    })
  }

  private function startSyncBasicPolicyInfo(helper : BillingInstructionBillingAPIWizardHelper) {
    this.TermNumber = helper.TermNumber
    this.PolicyNumber = helper.PolicyNumber
    this.PCPolicyPublicID = getPCPolicyPublicID(helper)
    this.EffectiveDate = helper.EditEffectiveDate.XmlDateTime
    this.Description = helper.Description
    this.TermConfirmed = true
    this.OfferNumber = helper.PolicyNumber
  }

  private function getPCPolicyPublicID(helper : BillingInstructionBillingAPIWizardHelper) : String {
    if (helper typeis IssuanceBillingAPIWizardHelper and helper.PCPolicyPublicID == null) {
      return ServerUtil.Product.ProductCode + ":" + SequenceUtil.next(1000000000, "PCPublicID")
    } else {
      return helper.PCPolicyPublicID
    }
  }
}
