package gw.policy

uses gw.plugin.Plugins
uses gw.plugin.commission.ICommission

@Export
class OverrideCommissionPlanHelper {

  private construct() {
  }

  /**
   * Initiates the OverrideCommissionPlanSettingSet based on the OverrideMethod, Percentage, and its PolicySections
   * @param policyPeriod
   * @return OverrideCommissionPlanSettingSet
   */
  static function initOverrideSettings(policyPeriod : PolicyPeriod) : OverrideCommissionPlanSettingSet {
    var result = policyPeriod.OverrideCommissionPlanSettings;
    for (setting in result.Settings) {
      // Initialize defaults
      setting.OverrideMethod = TC_NOCHANGE;
      var policyCommission = setting.PolicyCommission;
      setting.AlternateCommissionPlan = policyCommission.CommissionSubPlan.CommissionPlan;
      setting.Percentage = policyCommission.getCommissionRate(null).Points.resolve(0,
          java.math.RoundingMode.HALF_EVEN);
      for (section in policyPeriod.PolicySections) {
        var overrideCmsnPlanSectionSetting = new SectionCommissionOverrideSetting()
        overrideCmsnPlanSectionSetting.PolicySection = section
        var sectionCommissionOverride = section.SectionCommissionOverrides
            .firstWhere(\sect -> sect.Role == policyCommission.Role)
        if (sectionCommissionOverride != null && sectionCommissionOverride.OverrideRate != null) {
          overrideCmsnPlanSectionSetting.Percentage = sectionCommissionOverride.OverrideRate
        }
        setting.addToSectionCommissionOverrideSettings(overrideCmsnPlanSectionSetting)
      }
    }
    return result;
  }

  /**
   * Applies the commission overrides for each setting created under OverrideCommissionPlanSettingSet
   * @param overrideSettings OverrideCommissionPlanSettingSet
   */
  static function applyOverrideSettings(overrideSettings : OverrideCommissionPlanSettingSet) {
    for (setting in overrideSettings.OrderedSettings) {
      setting.apply()
      applyToCharges(setting)
    }
  }

  /**
   * Applies to charge commission the override based on selections in OverrideCommissionPlanSetting
   * @param setting OverrideCommissionPlanSetting
   */
  private static function applyToCharges(setting : OverrideCommissionPlanSetting) {
    for (chargeCommission in setting.PolicyCommission.CommissionableCharges) {
      var role = chargeCommission.PolicyCommission.Role
      if (isCommissionable(chargeCommission)) {
        if (setting.OverrideMethod == typekey.CmsnPlanOverrideMethod.TC_ALTERNATE) {
          var subplan = setting.AlternateCommissionPlan.getApplicableSubPlan(chargeCommission.PolicyCommission.PolicyPeriod)
          var newRate = subplan.getBaseRate(chargeCommission.PolicyCommission.Role)
          chargeCommission.Charge.overrideCommissionRate(role, newRate)
        } else if (setting.OverrideMethod == typekey.CmsnPlanOverrideMethod.TC_PERCENTAGE) {
          var sectionCommissionOverrideSetting = setting.SectionCommissionOverrideSettings.firstWhere(\elt -> elt.PolicySection.SectionType == chargeCommission.Charge.PolicySection.SectionType)
          if (sectionCommissionOverrideSetting != null and sectionCommissionOverrideSetting.Percentage != null) {
            chargeCommission.Charge.overrideCommissionRate(role, sectionCommissionOverrideSetting.Percentage)
          } else if (setting.Percentage != null)
            chargeCommission.Charge.overrideCommissionRate(role, setting.Percentage)
        }
      }
    }
  }

  /**
   * Returns true if the given charge commission is commissionable based on settings in the Commission plugin or false otherwise.
   * @param chargeCommission ChargeCommission
   * @return boolean
   */
  private static function isCommissionable(chargeCommission : ChargeCommission) : boolean {
    var policyCommission = chargeCommission.PolicyCommission
    return Plugins.get(ICommission)
        .isCommissionable(policyCommission.CommissionSubPlan, chargeCommission.Charge, policyCommission.Role)
  }
}