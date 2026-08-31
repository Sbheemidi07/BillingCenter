package gw.web.policy.billingapiwizard

uses gw.api.locale.DisplayKey
uses gw.api.util.LocaleUtil
uses gw.pl.util.BigDecimalUtil
uses gw.webservice.policycenter.bc5080.entity.anonymous.elements.BreakdownCategoryInfo_TranslatedCategoryNames
uses gw.webservice.policycenter.bc5080.entity.anonymous.elements.BreakdownCategoryInfo_TranslatedCriteriaNames
uses gw.webservice.policycenter.bc5080.entity.anonymous.elements.BreakdownItemInfo_Categories
uses gw.webservice.policycenter.bc5080.entity.anonymous.elements.ChargeInfo_BreakdownItemInfos
uses gw.webservice.policycenter.bc5080.entity.types.complex.ChargeInfo

uses java.math.BigDecimal

/**
 * A utility class for working with the following wizards:
 * {@link pcf.NewPolicyBillingAPIWizard}
 * {@link pcf.PolicyChangeBillingAPIWizard}
 * {@link pcf.RenewPolicyBillingAPIWizard}
 */
@Export
class ChargeInfoBillingAPIWizardUtil {

  static function getChargeInfos(helper : BillingInstructionBillingAPIWizardHelper) : ChargeInfo[] {
    return helper.ChargeInitializers.map(\detail -> makeChargeInfo(detail)).toTypedArray()
  }

  internal static function makeChargeInfo(charge : ChargeInitializerBillingAPIWizardHelper) : ChargeInfo {
    var apiCharge = new ChargeInfo() {
      :ChargePatternCode = charge.ChargePattern.ChargeCode,
      :ChargeGroup = charge.ChargeGroup,
      :WrittenDate = Date.CurrentDate.XmlDateTime,
      :Amount = charge.Amount.toString()
    }

    var breakDownAmountTotal = 0bd
    var breakdownAmounts = {}
    charge.BreakdownItems.each(\bdi -> {
      var apiCriterion = new ChargeInfo_BreakdownItemInfos() {
        :Amount = bdi.Amount.toString(),
        :Commissionable = bdi.Commissionable,
        :Description = bdi.Categories.Count < 2 ? DisplayKey.get("Java.ChargeInfo.Breakdown.Description.Other") : ""
      }
      for (category in bdi.Categories) {
        var apiCategory = new BreakdownItemInfo_Categories() {
          :CriteriaCode = category.CategoryType.Code,
          :CriteriaName = category.CategoryType.Name,
          :CategoryIdentifier = category.CategoryIdentifier,
          :CategoryName = category.CategoryName
        }
        addTranslatedCriteriaNames(category, apiCategory);
        addTranslatedCategoryNames(category, apiCategory);
        apiCriterion.Categories.add(apiCategory)
      }
      apiCharge.BreakdownItemInfos.add(apiCriterion)
    })

    if (not(BigDecimalUtil.isEqual(breakDownAmountTotal, BigDecimal.ZERO) or BigDecimalUtil.isEqual(breakDownAmountTotal, charge.Amount))) {  // either we have no breakdowns or else it should all add up
      throw new IllegalStateException (DisplayKey.get("Web.Policy.Multicurrency.ChargeInfoUtil.ChargeAmountShoulBeEqualToTheSumOfAllBreakdowns",
          charge.Amount, breakDownAmountTotal, breakdownAmounts.join(", ")))
    }
    return apiCharge
  }

  private static function addTranslatedCriteriaNames(category : ChargeBreakdownCategory,
                                                     apiCategory : BreakdownItemInfo_Categories) {
    for (language in LocaleUtil.getAllLanguages()) {
      LocaleUtil.runAsCurrentLanguage(LocaleUtil.toLanguage(language), \-> {
        var apiTranslation = new BreakdownCategoryInfo_TranslatedCriteriaNames() {
          :LanguageCode = language.Code,
          :Translation = category.CategoryType.Name
        }
        apiCategory.TranslatedCriteriaNames.add(apiTranslation)
      })
    }
  }

  private static function addTranslatedCategoryNames(category : ChargeBreakdownCategory,
                                                     apiCategory : BreakdownItemInfo_Categories) {
    for (language in LocaleUtil.getAllLanguages()) {
      LocaleUtil.runAsCurrentLanguage(LocaleUtil.toLanguage(language), \-> {
        var apiTranslation = new BreakdownCategoryInfo_TranslatedCategoryNames() {
          :LanguageCode = language.Code,
          :Translation = category.CategoryName
        }
        apiCategory.TranslatedCategoryNames.add(apiTranslation)
      })
    }
  }
}
