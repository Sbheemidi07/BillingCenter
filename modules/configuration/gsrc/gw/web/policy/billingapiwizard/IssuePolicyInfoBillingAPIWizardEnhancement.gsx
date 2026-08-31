package gw.web.policy.billingapiwizard

uses gw.api.util.DateUtil
uses gw.webservice.policycenter.bc5080.entity.types.complex.IssuePolicyInfo

/**
 * An enhancement library for working with the following wizards:
 * {@link pcf.NewPolicyBillingAPIWizard}
 * {@link pcf.PolicyChangeBillingAPIWizard}
 * {@link pcf.RenewPolicyBillingAPIWizard}
 */
@Export
enhancement IssuePolicyInfoBillingAPIWizardEnhancement : IssuePolicyInfo {
  function sync(helper : IssuanceBillingAPIWizardHelper) : gw.webservice.policycenter.bc5080.entity.types.complex.IssuePolicyInfo {
    this.syncPolicyChange(helper)
    commonSync(helper, helper.PolicyPaymentPlan.PublicID)
    return this
  }

  private function commonSync(helper : IssuanceBillingAPIWizardHelper, paymentPlanBillingId : String) {
    this.AccountNumber = helper.Account.AccountNumber
    this.AssignedRisk = helper.AssignedRisk
    this.PaymentPlanPublicId = paymentPlanBillingId
    this.ProducerCodeOfRecordId = helper.ProducerCodeRoleEntries.firstWhere(\pcre -> pcre.Role == PolicyRole.TC_PRIMARY).ProducerCode.PublicID
    this.ProductCode = helper.LOBCode.Code
    this.UWCompanyCode = helper.UWCompany.Code
    this.ModelDate = DateUtil.currentDate().XmlDateTime
    this.JurisdictionCode = helper.RiskJurisdiction.Code
    this.BillingMethodCode = helper.BillingMethod.Code
    this.PeriodStart = helper.PolicyPerEffDate.XmlDateTime
    this.PeriodEnd = helper.PolicyPerExpirDate.XmlDateTime
    this.TermNumber = helper.TermNumber != null ? helper.TermNumber : 1
    this.AltBillingAccountNumber = helper.OverridingPayerAccount.AccountNumber
    this.Currency = helper.Currency.Code
    this.HasScheduledFinalAudit = helper.RequireFinalAudit
  }
}
