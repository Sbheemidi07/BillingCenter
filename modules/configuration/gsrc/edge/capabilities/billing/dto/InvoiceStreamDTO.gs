package edge.capabilities.billing.dto

uses edge.jsonmapper.JsonProperty

/**
 * Data transfer object containing minimal information of an InvoiceStream.
 */
class InvoiceStreamDTO {

  /**
   * Internal payment group id.
   */
  @JsonProperty
  var _internalId : String as InternalId

  /**
   * User-friendly label for the invoice stream.
   */
  @JsonProperty
  var _label : String as Label

  /**
   * Line of business of policy level invoice stream.
   */
  @JsonProperty
  var _lob : String as LOB

  /**
   * Line of business of policy level invoice stream code.
   */
   @JsonProperty
   var _lobCode : String as LOBCode

}
