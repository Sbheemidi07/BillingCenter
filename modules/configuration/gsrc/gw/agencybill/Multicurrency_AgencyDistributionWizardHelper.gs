package gw.agencybill

uses gw.api.database.IQueryBeanResult
uses gw.api.locale.DisplayKey
uses gw.api.util.DisplayableException
uses gw.api.web.producer.agencybill.AgencyBillMoneyReceivedSetup
uses gw.api.web.producer.agencybill.distributionwizard.AgencyCycleDistChargeOwnerView
uses gw.pl.persistence.core.Bundle
uses gw.search.InvoiceItemQueryHelper
uses gw.search.Multicurrency_InvoiceItemSearchCriteria
uses gw.search.PolicyPeriodSearchCriteria
uses gw.search.StatementInvoiceSearchCriteria

/**
 * Extending AgencyDistributionWizardHelper for UI helper functions used on the {@link pcf.Multicurrency_AgencyDistributionWizard}
 */
@Export
class Multicurrency_AgencyDistributionWizardHelper extends AgencyDistributionWizardHelper {

  construct(theMoneySetup : AgencyBillMoneyReceivedSetup) {
    super(theMoneySetup)
  }

  /**
   * Returns a formatted string for the dispositions title based on if this is a credit distribution, or payment, or other
   *
   * @return formatted string for dispositions title
   */
  property get DispositionsTitle() : String {
    if (this.IsCreditDistribution) {
      return DisplayKey.get("Web.AgencyDistributionWizard.Step.Dispositions.Title.CreditDistribution")
    }
    if (this.IsPayment) {
      return DisplayKey.get("Web.AgencyDistributionWizard.Step.Dispositions.Title.Payment")
    }
    return DisplayKey.get("Web.AgencyDistributionWizard.Step.Dispositions.Title.Promise")

  }

  /**
   * Returns a formatted string for the money details title based on if this is a credit distribution, or payment, or other
   *
   * @return formatted string for money details title
   */
  property get MoneyDetailsTitle() : String {
    if (this.IsCreditDistribution) {
      return DisplayKey.get("Web.AgencyDistributionWizard.Step.MoneyDetails.Title.CreditDistribution")
    }
    if (this.IsPayment) {
      return DisplayKey.get("Web.AgencyDistributionWizard.Step.MoneyDetails.Title.Payment")
    }
    return DisplayKey.get("Web.AgencyDistributionWizard.Step.MoneyDetails.Title.Promise")

  }

  /**
   * Returns a formatted string for the distribution title based on if this is a credit distribution, or payment, or other
   *
   * @return formatted string for distribution title
   */
  property get DistributionTitle() : String {
    if (this.IsCreditDistribution) {
      return DisplayKey.get("Web.AgencyDistributionWizard.Step.Distribution.Title.CreditDistribution")
    }
    if (this.IsPayment) {
      return DisplayKey.get("Web.AgencyDistributionWizard.Step.Distribution.Title.Payment")
    }
    return DisplayKey.get("Web.AgencyDistributionWizard.Step.Distribution.Title.Promise")

  }

  /**
   * Returns a formatted string for the header based on if this is a credit distribution, or payment, or other
   *
   * @return formatted string for header
   */
  property get Header() : String {
    if (this.IsCreditDistribution) {
      return DisplayKey.get("Web.AgencyDistributionWizard.Step.MoneyDetails.DistributionDetailsHeader.CreditDistribution")
    }
    if (this.IsPayment) {
      return DisplayKey.get("Web.AgencyDistributionWizard.Step.MoneyDetails.DistributionDetailsHeader.Payment")
    }
    return DisplayKey.get("Web.AgencyDistributionWizard.Step.MoneyDetails.DistributionDetailsHeader.Promise")
  }

  /**
   * Returns a formatted string for the distribution based on if this is a credit distribution, or payment, or other
   *
   * @return formatted string for distribution description
   */
  property get DistributionDescription() : String {
    if (this.IsCreditDistribution) {
      return DisplayKey.get("Web.AgencyDistributionWizard.Step.MoneyDetails.DistributionDescription.CreditDistribution")
    }
    if (this.IsPayment) {
      return DisplayKey.get("Web.AgencyDistributionWizard.Step.MoneyDetails.DistributionDescription.Payment")
    }
    return DisplayKey.get("Web.AgencyDistributionWizard.Step.MoneyDetails.DistributionDescription.Promise")
  }

  /**
   * Returns a formatted string for the distribution based on if this is a credit distribution, or payment, or other
   *
   * @return formatted string for amount label
   */
  property get AmountLabel() : String {
    if (this.IsPayment) {
      return DisplayKey.get("Web.AgencyDistributionWizard.Step.MoneyDetails.Amount.Payment")
    }
    if (this.IsPromise) {
      return DisplayKey.get("Web.AgencyDistributionWizard.Step.MoneyDetails.Amount.Promise")
    }
    return ""
  }

  /**
   * Creates and returns a PolicyPeriodSearchCriteria with default values set based on the parameters of the wizard parameters set from the UI
   *
   * @return PolicyPeriodSearchCriteria with default values set based the distribution details
   */
  function createSearchCriteria() : PolicyPeriodSearchCriteria {
    var distributionType = this.IsPromise ?
        InvoiceItemQueryHelper.DistributionTypeEnum.Promise :
        InvoiceItemQueryHelper.DistributionTypeEnum.Payment
    var searchContext = this.AgencyCycleDistView != null ?
        PolicyPeriodSearchCriteria.SearchContextEnum.AnyPolicy : //DistributionScreen
        PolicyPeriodSearchCriteria.SearchContextEnum.PoliciesOnGivenStatements //MoneyDetails Screen

    var searchCriteria = new gw.search.PolicyPeriodSearchCriteria(distributionType, searchContext, this.MoneySetup.Producer)
    if (this.AgencyCycleDistView != null) { //DistributionScreen
      searchCriteria.InvoiceItemsToExclude = this.AgencyCycleDistView.AgencyCycleDist.DistItems.map(\di -> di.InvoiceItem)
    } else { //MoneyDetails Screen
      searchCriteria.StatementInvoices = this.MoneySetup.DistributeToStatements
    }
    return searchCriteria
  }

  /**
   * Executes a search on the input PolicyPeriodSearchCriteria
   *
   * @param searchCriteria PolicyPeriodSearchCriteria used as an input for executing a search
   * @return PolicyPeriod results of executing a search based on the PolicyPeriodSearchCriteria
   */
  function doSearch(searchCriteria : PolicyPeriodSearchCriteria) : IQueryBeanResult<PolicyPeriod> {
    return gw.search.SearchMethods.validateAndSearch(searchCriteria)
  }

  /**
   * Performs a search of invoice items associated with the input policy periods constrained by the input parameters
   * Creates prefilled dist items and associates them with the UI based AgencyCycleDistView for further screen modification
   *
   * @param policyPeriods               to use as a restriction for associated invoice items
   * @param filterByStatusIsBilledOrDue determines if billed or due invoice items should be included
   * @param policyPeriodSearchCriteria  holds screen based searcch parameter details
   * @param prefill                     determines how to prefil the items with net amounts or zeroes
   * @param bundle                      context for executing the search and adding invoice items to the associated agency cycle view
   */
  function addItemsFromSelectedPolicies(policyPeriods : PolicyPeriod[],
                                        filterByStatusIsBilledOrDue : boolean,
                                        policyPeriodSearchCriteria : PolicyPeriodSearchCriteria,
                                        prefill : AgencyCycleDistPrefill,
                                        bundle : Bundle) {
    var searchCriteria = new Multicurrency_InvoiceItemSearchCriteria()
    searchCriteria.IncludeOnlyBilledAndDueItems = filterByStatusIsBilledOrDue
    searchCriteria.PayingProducer = this.MoneySetup.Producer
    if (policyPeriodSearchCriteria.PayerTypeIsAccount && policyPeriodSearchCriteria.PayerAccount != null) {
      searchCriteria.PayerIsAnAccount = true
      searchCriteria.PayerAccountNumber = policyPeriodSearchCriteria.PayerAccount.AccountNumber
    } else if (policyPeriodSearchCriteria.PayerTypeIsProducer) {
      searchCriteria.PayerIsAnAccount = false
      searchCriteria.PayerProducerName = this.MoneySetup.Producer.Name
    }
    searchCriteria.DistributionTypeIsPromise = this.IsPromise
    searchCriteria.restrictToInvoiceItemsOnPolicyPeriods(policyPeriods)
    var invoiceItems = searchCriteria.performSearch(this.AgencyCycleDistView.AgencyCycleDist).map(\ii -> ii)
    this.AgencyCycleDistView.addInvoiceItems(invoiceItems?.toTypedArray(), prefill)
    bundle.commit()
  }

  /**
   * Creates the StatementInvoiceSearchCriteria for the producer
   *
   * @param producer to associate with the returned StatementInvoiceSearchCriteria
   * @return StatementInvoiceSearchCriteria prefilled with details of payment type and producer
   */
  function createSearchCriteriaStatement(producer : Producer) : StatementInvoiceSearchCriteria {
    var distributionType = this.IsPromise
        ? InvoiceItemQueryHelper.DistributionTypeEnum.Promise
        : InvoiceItemQueryHelper.DistributionTypeEnum.Payment
    var searchCriteria = new StatementInvoiceSearchCriteria(distributionType)
    searchCriteria.Producer = producer
    return searchCriteria
  }

  /**
   * Returns a title for the Agency Distribution Wizard
   *
   * @param view holds details of the Agency Cycle View to be used on the UI wizard
   * @return formatted string for the wizard title
   */
  function getWizardTitleForAgencyDistribution(view : AgencyCycleDistChargeOwnerView) : String {
    if (this.IsPayment) {
      if (view.ChargeOwner typeis PolicyPeriod) {
        return DisplayKey.get("Web.AgencyDistributionWizard.DetailsPopup.Title.Payment.PolicyPeriod")
      }
      if (view.ChargeOwner typeis Collateral) {
        return DisplayKey.get("Web.AgencyDistributionWizard.DetailsPopup.Title.Payment.Collateral")
      }
      if (view.ChargeOwner typeis CollateralRequirement) {
        return DisplayKey.get("Web.AgencyDistributionWizard.DetailsPopup.Title.Payment.CollateralRequirement")
      }
      return DisplayKey.get("Web.AgencyDistributionWizard.DetailsPopup.Title.Payment.Account")

    }
    if (this.IsPromise) {
      if (view.ChargeOwner typeis PolicyPeriod) {
        return DisplayKey.get("Web.AgencyDistributionWizard.DetailsPopup.Title.Promise.PolicyPeriod")
      }
      if (view.ChargeOwner typeis Collateral) {
        return DisplayKey.get("Web.AgencyDistributionWizard.DetailsPopup.Title.Promise.Collateral")
      }
      if (view.ChargeOwner typeis CollateralRequirement) {
        return DisplayKey.get("Web.AgencyDistributionWizard.DetailsPopup.Title.Promise.CollateralRequirement")
      }
      return DisplayKey.get("Web.AgencyDistributionWizard.DetailsPopup.Title.Promise.Account")
    }
    if (view.ChargeOwner typeis PolicyPeriod) {
      return DisplayKey.get("Web.AgencyDistributionWizard.DetailsPopup.Title.CreditDistribution.PolicyPeriod")
    }
    if (view.ChargeOwner typeis Collateral) {
      return DisplayKey.get("Web.AgencyDistributionWizard.DetailsPopup.Title.CreditDistribution.Collateral")
    }
    if (view.ChargeOwner typeis CollateralRequirement) {
      return DisplayKey.get("Web.AgencyDistributionWizard.DetailsPopup.Title.CreditDistribution.CollateralRequirement")
    }
    return DisplayKey.get("Web.AgencyDistributionWizard.DetailsPopup.Title.CreditDistribution.Account")
  }

  /**
   * Validates amount to apply on the agency cycle dist view
   *
   * @throws DisplayableException if net amount to apply is invalid
   */
  function validateAmountToApply() {
    var agencyCyleDistChargeOwnerViews = this.AgencyCycleDistView.ChargeOwners
    for (var agencyCycleDistChargeOwnerView in agencyCyleDistChargeOwnerViews) {
      var agencyDistItems = agencyCycleDistChargeOwnerView.AgencyDistItems
      for (var agencyDistItem in agencyDistItems) {
        if (this.isNetAmountToApplyInvalid(agencyDistItem)) {
          throw new DisplayableException(DisplayKey.get("Java.Error.AgencyCycleDistChargeOwnerView.InvalidGrossAndCommissionDistributionAmount"));
        }
      }
    }
  }

}