package edge.capabilities.billing.dto
uses edge.jsonmapper.JsonProperty
uses java.util.Date
uses edge.capabilities.currency.dto.AmountDTO

/**
 * Summary for the invoice. Contains aggregated data for the invoice items.
 */
final class InvoiceSummaryDTO {

  /**
   * Event Date of invoice.
   */
  @JsonProperty
  var _eventDate : Date as EventDate

  /**
   * Invoice due date
   */
  @JsonProperty
  var _dueDate : Date as DueDate

  /**
   * Invoice Status
   */
  @JsonProperty
  var _invoiceStatus : InvoiceStatus as InvoiceStatus

  /**
   * Breakdown of invoice
   */
  @JsonProperty
  var _breakdown : InvoiceBreakdownDTO as Breakdown

  /**
   * Total value of invoice
   */
  @JsonProperty
  var _totalValue : AmountDTO as TotalValue

  /**
   * Amount paid off on invoice
   */
  @JsonProperty
  var _totalPaid : AmountDTO as TotalPaid

  /**
   * Amount left to pay on invoice
   */
  @JsonProperty
  var _amountDue : AmountDTO as AmountDue

  /**
   * Invoice number
   */
  @JsonProperty 
  var _invoiceNumber : String as InvoiceNumber

  /**
   * Invoice ID
   */
  @JsonProperty
  var _invoiceId : String as InvoiceId

  /**
   * Paid status of invoice
   */
  @JsonProperty
  var _paidStatus : InvoicePaidStatus as PaidStatus

  /**
   * This is the date on which the last payment occured against any of the invoice items in this invoice
   */
  @JsonProperty
  var _lastPaymentDate : Date as LastPaymentDate
}
