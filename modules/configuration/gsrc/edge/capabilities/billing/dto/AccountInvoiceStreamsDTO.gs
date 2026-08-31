package edge.capabilities.billing.dto

uses edge.jsonmapper.JsonProperty

/**
 * Data transfer object containing an array of invoice streams.
 */
class AccountInvoiceStreamsDTO {

  /**
   * Account level billing level flag
   **/
  @JsonProperty
  var _accountLevelBilling : boolean as AccountLevelBilling

  /**
   * Array of invoice streams on this account
   */
  @JsonProperty
  var _invoiceStream : InvoiceStreamDTO[] as InvoiceStreams

}
