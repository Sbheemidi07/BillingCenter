package gw.webservice.bc.bc900

uses gw.api.webservice.exception.BadIdentifierException
uses gw.api.webservice.exception.DataConversionException
uses gw.api.webservice.exception.SOAPServerException
uses gw.transaction.Transaction
uses gw.webservice.util.WebserviceEntityLoader
uses gw.xml.ws.annotation.WsiWebService

@WsiWebService("http://guidewire.com/bc/ws/gw/webservice/bc/bc900/PaymentInstrumentAPI")
@Export
@Deprecated(:value="900 inter-app integration packages will be removed in BC11.", :version="BC 10.0.0")
class PaymentInstrumentAPI {

  @Throws(SOAPServerException, "If communication error or any other SOAP problem occurs.")
  @Throws(DataConversionException, "If the accountNumber is null.")
  @Throws(BadIdentifierException, "If there are no Accounts with the given accountNumber.")
  function getPaymentInstrumentsForAccount( accountNumber: String ) : PaymentInstrumentRecord[] {
    var account = WebserviceEntityLoader.loadAccountByAccountNumber( accountNumber )
    return account.PaymentInstruments.map( \ instrument -> PaymentInstruments.toRecord( instrument ))?.toTypedArray()
  }

  @Throws(SOAPServerException, "If communication error or any other SOAP problem occurs.")
  @Throws(BadIdentifierException, "If there are no Accounts with the given accountNumber.")
  @Throws(DataConversionException, "If the accountNumber is null.")
  @Throws(DataConversionException, "If paymentInstrumentRecord.PublicId is not null (The PaymentInstrument already exists in the system)")
  @Throws(DataConversionException, "If paymentInstrumentRecord.OneTime is true")
  function createPaymentInstrumentOnAccount( accountNumber : String, paymentInstrumentRecord : PaymentInstrumentRecord ) : PaymentInstrumentRecord {
    PaymentInstruments.validateForCreation(paymentInstrumentRecord)

    var newInstrument : PaymentInstrument
    Transaction.runWithNewBundle( \ bundle -> {
      var account = WebserviceEntityLoader.loadAccountByAccountNumber( accountNumber )
      newInstrument = PaymentInstruments.toEntity( paymentInstrumentRecord )
      newInstrument.Account = account
    })
    return PaymentInstruments.toRecord( newInstrument )
  }
  
  @Throws(SOAPServerException, "If communication error or any other SOAP problem occurs.")
  @Throws(DataConversionException, "If the producerID is null.")
  @Throws(BadIdentifierException, "If there are no Producers with the given producerID.")
  function getPaymentInstrumentsForProducer( producerID: String ) : PaymentInstrumentRecord[] {
    var producer = WebserviceEntityLoader.loadProducer( producerID )
    return producer.PaymentInstruments.map( \ instrument -> PaymentInstruments.toRecord( instrument ))?.toTypedArray()
  }

  @Throws(SOAPServerException, "If communication error or any other SOAP problem occurs.")
  @Throws(BadIdentifierException, "If there are no Producers with the given producerID.")
  @Throws(DataConversionException, "If the producerID is null.")
  @Throws(DataConversionException, "If paymentInstrumentRecord.PublicId is not null (the PaymentInstrument already exists in the system))")
  @Throws(DataConversionException, "If paymentInstrumentRecord.OneTime is true")
  function createPaymentInstrumentOnProducer( producerID : String, paymentInstrumentRecord : PaymentInstrumentRecord ): PaymentInstrumentRecord {
    PaymentInstruments.validateForCreation(paymentInstrumentRecord)
    
    var newInstrument : PaymentInstrument
    Transaction.runWithNewBundle( \ bundle -> {
      var producer = WebserviceEntityLoader.loadProducer( producerID )
      newInstrument = PaymentInstruments.toEntity( paymentInstrumentRecord )
      newInstrument.Producer = producer
    })
    return PaymentInstruments.toRecord( newInstrument )
  }
}
