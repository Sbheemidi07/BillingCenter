package edge.capabilities.usergen

uses com.guidewire.pl.system.dependency.PLDependencies
uses edge.util.helper.UserUtil
uses gw.api.data.UserProvider
uses gw.api.server.Availability
uses gw.api.server.AvailabilityLevel
uses gw.api.startable.IStartablePlugin
uses gw.api.startable.StartablePluginCallbackHandler
uses gw.api.startable.StartablePluginState
uses edge.PlatformSupport.Logger
uses gw.api.util.SampleDataGenerator

@Availability(AvailabilityLevel.MULTIUSER)
@Distributed
class ProvisioningUserDataPlugin implements IStartablePlugin {

  final var LOGGER = new Logger(ProvisioningUserDataPlugin.Type.QName)
  var _state = StartablePluginState.Stopped;
  var _callbackHandler: StartablePluginCallbackHandler;

  override property get State(): StartablePluginState {
    return _state
  }

  override function start(callbackHandler: StartablePluginCallbackHandler, isStarting: boolean): void {
    _callbackHandler = callbackHandler
    _callbackHandler.execute(\-> {
      _state = StartablePluginState.Started
      LOGGER.logDebug("BC: Sample data plugin started")

      // Check if is production server
      if(!isProductionServer()) {
        LOGGER.logDebug("BC: User Data Plugin running on non production env")

        if(!checkSampleData()) {
          if(loadSampleData()) {
            LOGGER.logDebug("BC: Sample Data has loaded successfully")
          } else {
            LOGGER.logDebug("BC: Sample Data has not loaded")
          }
        } else {
          LOGGER.logDebug("BC: Sample Data has already been loaded")
        }

        if(!checkPuUser()) {
          if(loadPuUser()) {
            LOGGER.logDebug("BC: PU User has loaded successfully")
          } else {
            LOGGER.logDebug("BC: PU User has not loaded")
          }
        } else {
          LOGGER.logDebug("BC: PU User has already been loaded")
        }
      }
    })
  }

  override function stop(isShuttingDown: boolean): void {
    _callbackHandler.log("Sample data plugin stopped")
    _callbackHandler = null
    _state = StartablePluginState.Stopped
  }

  private function loadSampleData(): boolean {
    try {
      SampleDataGenerator.generateDefaultSampleData()
    } catch (e: Exception) {
      LOGGER.logError("BC: Sample data has not been loaded: " + e)
      return false
    }
    return true
  }

  private function loadPuUser(): boolean {
    try {
      new UserProvider().load()
    } catch (e: Exception) {
      LOGGER.logError("BC: PU User has not been loaded: " + e)
      return false
    }
    return true
  }

  private function checkSampleData(): Boolean {
    var user = UserUtil.getUserByName("aapplegate")

    if(user === null) {
      return false
    }

    return true
  }

  private function checkPuUser(): Boolean {
    var user = UserUtil.getUserByName("mpu")

    if(user === null) {
      return false
    }

    return true
  }

  /**
   * Checks the environment of the server (Prod, preprod, dev, etc.).
   **/
  private static function isProductionServer() : Boolean {
    return PLDependencies.getServerMode().isProduction()
  }

}