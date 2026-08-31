package gw.search

uses gw.api.address.AddressFormatter

/**
 * Helper class used at the {@link pcf.Multicurrency_ProducerSearchResultsLV}
 */
@Export
class Multicurrency_ProducerSearchResultsHelper {

  /**
   * Returns a formatted address based on the producerSearchView row holding details of the producer
   *
   * @param producerSearchView represents a producer row to get address details from
   * @return String representing the formatted address from the producer details contained by the producerSearchView
   */
  function formattedAddress(producerSearchView : ProducerSearchView) : String {
    var af = new AddressFormatter() {
      :Country = producerSearchView.Country,
      :State = producerSearchView.State,
      :City = producerSearchView.City,
      :CityKanji = producerSearchView.CityKanji,
      :AddressLine1 = producerSearchView.AddressLine1,
      :AddressLine1Kanji = producerSearchView.AddressLine1Kanji,
      :PostalCode = producerSearchView.PostalCode}
    return af.format(af, ", ")
  }
}