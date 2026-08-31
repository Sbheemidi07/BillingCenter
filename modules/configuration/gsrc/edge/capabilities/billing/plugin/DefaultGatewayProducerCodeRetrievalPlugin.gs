package edge.capabilities.billing.plugin

uses java.util.Set
uses edge.security.EffectiveUserProvider
uses edge.di.annotations.ForAllGwNodes
uses edge.Plugin.pcintegration.pc1000.ProducerCodeRetrieverPlugin

/**
 * Default implementation for the gateway producer code retrieval plugin.
 */
class DefaultGatewayProducerCodeRetrievalPlugin implements IGatewayProducerCodeRetrievalPlugin {
  private var _userProvider: EffectiveUserProvider as readonly UserProvider
  private var producerCodeRetrieverPlugin: ProducerCodeRetrieverPlugin
  
  @ForAllGwNodes
  construct(aUserProvider: EffectiveUserProvider) {
    _userProvider = aUserProvider
    producerCodeRetrieverPlugin = new ProducerCodeRetrieverPlugin ()
  }
  
  override function getProducerCodes() : Set<String> {
    final var userProducerCodes = producerCodeRetrieverPlugin.retrieveProducerCodesByUserName(UserProvider.EffectiveUser.Username)
    return userProducerCodes*.Code.toSet()
  }

}
