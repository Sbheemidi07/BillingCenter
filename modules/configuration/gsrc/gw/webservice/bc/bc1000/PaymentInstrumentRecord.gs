package gw.webservice.bc.bc1000

uses gw.xml.ws.annotation.WsiExportable

/**
 * A PaymentInstrumentRecord is a data transfer object POGO for passing the details of a PaymentInstrument
 * to and from a web service.
 *
 * If the PaymentInstrumentRecord describes a new PaymentInstrument that has not been saved to the database,
 * the properties DisplayName and PublicID can be null.
 *
 * Customer configuration: modify this to add a variable for each extension column you added to PaymentInstrument.
 */

@WsiExportable ("http://guidewire.com/bc/ws/gw/webservice/bc/bc1000/PaymentInstrumentRecord")
@Export
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
final class PaymentInstrumentRecord {

   // The PublicID is the PublicID for the existing PaymentInstrument entity.
   // This can also be set if the record is for a new PaymentInstrument.  In that case the PublicID
   // must be unique and will be used to set the PublicID of the new PaymentInstrument.
    private var _publicID: String as PublicID

    // The DisplayName of the PaymentInstrument for the current locale. Can be null if the record
    // is for a new PaymentInstrument.
    private var _displayName: String as DisplayName

    
    // The token is a string used by external systems to identify this PaymentInstrument
    private var _token : String as Token

    // The detail field is a string used to provide a way to control the display the PaymentInstrument
    private var _detail : String as Detail

    private var _paymentMethod: PaymentMethod as PaymentMethod
    private var _oneTime: Boolean as OneTime

 public function toString() : String {
  return "PaymentInstrumentRecord " +
      {"publicID" -> _publicID,
          "displayName" -> _displayName,
          "token" -> _token,
          "detail" -> _detail,
          "paymentMethod" -> _paymentMethod,
          "oneTime" -> _oneTime}
 }

}
