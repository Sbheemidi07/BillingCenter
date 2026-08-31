package libraries

uses pcf.Multicurrency_AgencyBillStatementDetailPopup

/**
 * Multicurrency enhancement to InvoiceItem entity
 */
@Export
enhancement Multicurrency_InvoiceItemEnhancement : InvoiceItem {
  /**
   * Redirects use to the Multicurrency_AgencyBillStatementDetail Popup if this invoice item is associated
   * with a statement invoice
   */
  function StatementInvoiceDetailViewActionForAllCurrencies() {
    if (this.Invoice typeis StatementInvoice) {
      Multicurrency_AgencyBillStatementDetailPopup.push(this.Invoice)
    }
  }
}
