package gw.webservice.bc.bc1000

uses gw.pl.currency.MonetaryAmount
uses gw.xml.ws.annotation.WsiExportable

/**
 * Data Transfer Object ("DTO") to represent a summary of data from an {@link Producer} for use by a WS-I webservice.
 * <p>The specific mappings for {@link gw.webservice.bc.bc1000.ProducerInfoDTO} are as follows:
 * <table border="1"><tr><td><b>Field</b></td><td><b>Maps to</b></td></tr><tr><td>Name</td><td>Producer.Name</td></tr><tr><td>NameKanji</td><td>Producer.NameKanji</td></tr><tr><td>PublicID</td><td>Producer.PublicID</td></tr><tr><td>TotalGrossPremium</td><td>Charge amount total from charges of category Premium on PolicyPeriods</td></tr><tr><td>TotalPastDue</td><td>Total of the Due TAccount balance for all charges on PolicyPeriods</td></tr><tr><td>TotalOutstanding</td><td>Total of the Billed and Due TAccount balance for all charges on PolicyPeriods</td></tr><tr><td>PrimaryAddress</td><td>primary address of the primary producer contact</td></tr><tr><td>InfoDate</td><td>Date and Time this DTO was last updated</td></tr></table></p>
 * Customer configuration: modify this file by adding a property that should be displayed in the summary.
*/
@Export
@WsiExportable("http://guidewire.com/bc/ws/gw/webservice/bc/bc1000/ProducerInfoDTO")
@Deprecated(:value="1000 inter-app integration packages will be removed in a future release.", :version="BC 2019.11.0")
final class ProducerInfoDTO {
  var _name               : String         as Name
  var _nameKanji          : String         as NameKanji
  var _publicID           : String         as PublicID
  var _totalGrossPremium  : MonetaryAmount as TotalGrossPremium
  var _totalPastDue       : MonetaryAmount as TotalPastDue
  var _totalOutstanding   : MonetaryAmount as TotalOutstanding
  var _primaryAddress     : gw.webservice.bc.bc1000.AddressDTO as PrimaryAddress
  var _infoDate           : Date       as  InfoDate

  /**
   * Creates a new ProducerInfoDTO that represents the current snapshot state of the supplied Producer.
   * @param that The Producer to be represented.
   */
  static function valueOf(that : Producer) : gw.webservice.bc.bc1000.ProducerInfoDTO {
    return new gw.webservice.bc.bc1000.ProducerInfoDTO().readFrom(that)
  }

  /**
   * Set the fields in this DTO using the supplied Producer
   * @param that The Producer to copy from.
   */
  final function readFrom(that :Producer) : gw.webservice.bc.bc1000.ProducerInfoDTO {
    Name = that.Name
    NameKanji = that.NameKanji
    PublicID = that.PublicID
    TotalGrossPremium = that.TotalGrossPremiumOnPolicyPeriods
    TotalPastDue = that.getTAccountBalanceOnPolicyPeriods(TAccountPatternSuffix.TC_DUE, true)
    TotalOutstanding = that.getTAccountBalanceOnPolicyPeriods(TAccountPatternSuffix.TC_BILLED, true).add(TotalPastDue);
    InfoDate = Date.CurrentDate
    PrimaryAddress = gw.webservice.bc.bc1000.AddressDTO.valueOf(that.PrimaryContact.Contact.PrimaryAddress)
    return this
  }
}