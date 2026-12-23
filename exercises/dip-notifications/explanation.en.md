The protocol describes the one operation the service needs. `Email` satisfies the contract by providing `send` with a compatible signature.

The caller now chooses the channel. To verify this, a test injects an in-memory inbox that records calls and returns its own response.
