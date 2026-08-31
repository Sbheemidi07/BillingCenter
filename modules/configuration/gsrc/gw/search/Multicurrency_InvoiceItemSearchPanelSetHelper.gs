package gw.search

uses entity.BaseDist
uses gw.api.locale.DisplayKey
uses typekey.Currency

/**
 * A helper class used in Multicurrency_InvoiceItemSearchPanelSet.pcf
 */
@Export
class Multicurrency_InvoiceItemSearchPanelSetHelper {
  /**
   * Creates a new search criteria
   *
   * @param initialPayerAccount  to set the paying account on the invoice item search criteria
   * @param initialPayerProducer to set the paying producer on the invoice item search criteria
   * @param currency             of the invoice item search criteria
   * @return invoice item search criteria
   */
  function createNewSearchCriteria(initialPayerAccount : Account, initialPayerProducer : Producer, currency : Currency) : Multicurrency_InvoiceItemSearchCriteria {
    var criteria = new gw.search.Multicurrency_InvoiceItemSearchCriteria()
    criteria.PayingAccount = initialPayerAccount
    criteria.PayerAccountNumber = initialPayerAccount.AccountNumber
    criteria.PayingProducer = initialPayerProducer
    criteria.PayerProducerName = initialPayerProducer as String
    criteria.SearchCurrency = currency
    return criteria
  }

  /**
   * Returns the policy period label.
   *
   * @param baseDist to determine the policy period label from
   * @return string for the policy period label
   */
  function getPolicyPeriodLabel(baseDist : BaseDist) : String {
    return baseDist typeis DirectBillPayment
        ? DisplayKey.get("Web.AddInvoiceItemsPopup.InvoiceItemsLV.PolicyPeriod")
        : DisplayKey.get("Web.AddInvoiceItemsPopup.InvoiceItemsLV.Policy")
  }

  /**
   * Returns the owner label.
   *
   * @param baseDist to determine the owner label from
   * @return formatted string for the owner label
   */
  function getOwnerLabel(baseDist : BaseDist) : String {
    return baseDist typeis DirectBillPayment
        ? DisplayKey.get("Web.AddInvoiceItemsPopup.InvoiceItemsLV.Owner")
        : DisplayKey.get("Web.AddInvoiceItemsPopup.InvoiceItemsLV.Account")
  }

  /**
   * Returns the invoice date label.
   * @param baseDist to determine invoice date label
   * @return formatted string for the invoice date label
   */
  function getInvoiceDateLabel(baseDist : BaseDist) : String {
    return baseDist typeis DirectBillPayment
        ? DisplayKey.get("Web.AddInvoiceItemsPopup.InvoiceItemsLV.InvoiceDate")
        : DisplayKey.get("Web.AddInvoiceItemsPopup.InvoiceItemsLV.StatementDate")
  }

  /**
   * Returns the commission label
   *
   * @param baseDist to determine the commission label from
   * @return formatted string for the commission label
   */
  function getCommissionLabel(baseDist : BaseDist) : String {
    return baseDist typeis DirectBillPayment
        ? DisplayKey.get("Web.AddInvoiceItemsPopup.InvoiceItemsLV.CommissionAmount")
        : DisplayKey.get("Web.AddInvoiceItemsPopup.InvoiceItemsLV.Commission")
  }

  /**
   * Returns the producer code of the invoice item
   *
   * @param baseDist to determine path for retrieving producer code from the invoice item
   * @param invoiceItem to get the producer code from
   * @return producer code from the invoice item
   */
  function getProducerCode(baseDist : BaseDist, invoiceItem : InvoiceItem) : ProducerCode {
    return baseDist typeis DirectBillPayment
        ? invoiceItem.PolicyPeriod.PrimaryPolicyCommission.ProducerCode
        : invoiceItem.ActivePrimaryItemCommission.PolicyCommission.ProducerCode;
  }

  /**
   * Returns true if the base dist is not agency cycle dist or if invoice status is not carried forward or not written off
   *
   * @param baseDist to determine the type of distribution from
   * @param value status of the invoice to determine the billed status from
   * @return true if not agency cycle distribution or not carried forward or written off
   */
  function getFilterBilledStatus(baseDist : BaseDist, value : InvoiceStatus) : boolean {
    if (baseDist typeis AgencyCycleDist) {
      return (value != InvoiceStatus.TC_CARRIEDFORWARD and value != InvoiceStatus.TC_WRITTENOFF)
    }
    return true
  }

}