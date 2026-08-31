package gw.web.policy.billingapiwizard

uses gw.webservice.policycenter.bc5080.entity.types.complex.PCContactInfo
uses gw.webservice.policycenter.bc5080.entity.types.complex.PolicyChangeInfo

/**
 * An enhancement library for working with the following wizards:
 * {@link pcf.NewPolicyBillingAPIWizard}
 * {@link pcf.PolicyChangeBillingAPIWizard}
 * {@link pcf.RenewPolicyBillingAPIWizard}
 */
@Export
enhancement PolicyChangeInfoBillingAPIWizardEnhancement : PolicyChangeInfo {

  function syncPolicyChange(helper : BillingInstructionBillingAPIWizardHelper) {
    commonSync(helper)
    var primaryAccountContactForInsured = helper.Account.Insured ?: helper.Account.PrimaryPayer
    var primaryInsured = primaryAccountContactForInsured?.Contact
    if (primaryInsured != null) {
      var contactInfo = new PCContactInfo()
      contactInfo.sync(primaryInsured)
      this.PrimaryNamedInsuredContact.$TypeInstance = contactInfo
    }
  }

  private function commonSync(helper : BillingInstructionBillingAPIWizardHelper) {
    this.syncBasicPolicyInfo(helper)
    this.Description = helper.Description
    this.JurisdictionCode = helper.RiskJurisdiction.Code
    this.PeriodStart = (helper.EditEffectiveDate ?: helper.PolicyPerEffDate).XmlDateTime
    this.PeriodEnd = helper.PolicyPerExpirDate.XmlDateTime
  }
}
