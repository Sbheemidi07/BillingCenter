package gw.command

uses gw.api.database.Query
uses gw.api.database.Relop
uses gw.transaction.Transaction

@Export
class Dev extends BaseCommand {

  construct() {

  }

  function retireAll() {
    retireAllPolicies()
    retireAllAccounts()
  }

  function retireAllPolicies() {
    var query = Query.make(PolicyPeriod).select()
    for (p in query) {
      Transaction.runWithNewBundle(\bundle -> {
        bundle.loadBean(p.ID).remove()
      })
    }
  }

  function retireAllAccounts() {
    var query = Query.make(Account).select()
    for (p in query) {
      Transaction.runWithNewBundle(\bundle -> {
        bundle.loadBean(p.ID).remove()
      })
    }
  }

  function flushGlobalCache() {
    com.guidewire.pl.system.dependency.PLDependencies.getGlobalCache().flushCaches();
    displayMessage("Global Cache Flushed.")
  }

  function findAndProcessOneEligiblePaymentRequest() : String {
    var query = Query.make(PaymentRequest)
    query.compare(PaymentRequest.STATUSDATE_PROP.get(), Relop.LessThanOrEquals, Date.Today)
    query.compare(PaymentRequest.STATUS_PROP.get(), Relop.Equals, PaymentRequestStatus.TC_REQUESTED)
    var paymentRequest = query.select().FirstResult
    if (paymentRequest == null) {
      return "No eligible PaymentRequests found."
    } else {
      gw.transaction.Transaction.runWithNewBundle(\bundle -> {
        paymentRequest = bundle.add(paymentRequest)
        com.guidewire.bc.system.internal.InternalMethods.asPaymentRequestInternal(paymentRequest).advanceStatusAndSetDate()
      })
      return "Processed Payment Request #" + paymentRequest.PublicID + ": Status advanced to " + paymentRequest.getStatus().DisplayName
    }
  }
}
