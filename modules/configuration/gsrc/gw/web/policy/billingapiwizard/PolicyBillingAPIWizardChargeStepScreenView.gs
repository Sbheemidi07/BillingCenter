package gw.web.policy.billingapiwizard

uses gw.api.database.Query
uses gw.util.Pair

uses java.util.function.BiConsumer
uses java.util.function.Consumer

uses entity.ChargeBreakdownCategory

/**
 * A utility class for working with the following wizards:
 * {@link pcf.NewPolicyBillingAPIWizard}
 * {@link pcf.PolicyChangeBillingAPIWizard}
 * {@link pcf.RenewPolicyBillingAPIWizard}
 */
@Export
class PolicyBillingAPIWizardChargeStepScreenView {

  private var _policyHelper : BillingInstructionBillingAPIWizardHelper as readonly PolicyHelper

  construct(policyHelper : BillingInstructionBillingAPIWizardHelper) {
    _policyHelper = policyHelper
  }

  function beforeCommit() {
    consolidateEquivalentBreakdownCategoriesIntoSingleInstance()
  }

  private function consolidateEquivalentBreakdownCategoriesIntoSingleInstance() {
    var categoryNameAndTypeToSingleCategoryInstance = computeSingleInstanceForEquivalentCategories()
    forEachCategoryInEachBreakdownItem(_policyHelper.ChargeInitializers, (\category, breakdownItem -> {
      var singleCategoryInstance = categoryNameAndTypeToSingleCategoryInstance.get(idAndCategoryType(category))
      if (category != singleCategoryInstance) {
        breakdownItem.removeCategory(category)
        breakdownItem.addCategory(singleCategoryInstance)
        category.remove()
      }
    }))
  }

  /**
   * Two categories are equivalent if they have the same CategoryIdentifier and CategoryType
   */
  private function computeSingleInstanceForEquivalentCategories() : HashMap<Pair<String, ChargeBreakdownCategoryType>, ChargeBreakdownCategory> {
    var categoryIdAndTypeToSingleCategoryInstance = new HashMap<Pair<String, ChargeBreakdownCategoryType>, ChargeBreakdownCategory>()
    forEachCategory(_policyHelper.ChargeInitializers, (\category ->
        categoryIdAndTypeToSingleCategoryInstance.computeIfAbsent(
            idAndCategoryType(category),
            \absentCategoryIdAndType -> existingCategoryWithIdentifier(
                absentCategoryIdAndType.First, absentCategoryIdAndType.Second) ?: category)))
    return categoryIdAndTypeToSingleCategoryInstance;
  }

  private function idAndCategoryType(category : ChargeBreakdownCategory) : Pair<String, ChargeBreakdownCategoryType> {
    return new Pair<String, ChargeBreakdownCategoryType>(category.CategoryIdentifier, category.CategoryType);
  }

  private function existingCategoryWithIdentifier(categoryIdentifier : String, categoryType : ChargeBreakdownCategoryType) : ChargeBreakdownCategory {
    return Query.make(entity.ChargeBreakdownCategory)
        .compare(ChargeBreakdownCategory#CategoryIdentifier, Equals, categoryIdentifier)
        .compare(ChargeBreakdownCategory#CategoryType, Equals, categoryType)
        .select()
        .getAtMostOneRow()
  }

  private function forEachCategory(initializers : List<ChargeInitializerBillingAPIWizardHelper>, consumer : Consumer<ChargeBreakdownCategory>) {
    forEachCategoryInEachBreakdownItem(initializers, \category, breakdownItem -> consumer.accept(category))
  }

  private function forEachCategoryInEachBreakdownItem(initializers : List<ChargeInitializerBillingAPIWizardHelper>,
                                                      consumer : BiConsumer<ChargeBreakdownCategory, ChargeBreakdownItem>) {
    if (initializers != null) {
      initializers.forEach(\initializer ->
          initializer.BreakdownItems.forEach(\breakdownItem ->
              breakdownItem.Categories
                  .forEach(\category -> consumer.accept(category, breakdownItem))))
    }
  }

}