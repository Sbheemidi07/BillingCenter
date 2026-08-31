package edge.capabilities.billing.plugin

uses java.util.Set

/**
 * Retrieves producer codes available
 */
interface IGatewayProducerCodeRetrievalPlugin {
  function getProducerCodes() : Set<String>
}
