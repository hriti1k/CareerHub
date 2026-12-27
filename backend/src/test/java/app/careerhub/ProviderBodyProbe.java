package app.careerhub;

import java.nio.ByteBuffer;
import java.util.List;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.Flow;

public class ProviderBodyProbe {
    private static class Subscription implements Flow.Subscription {
        boolean cancelled;
        @Override public void request(long count) {}
        @Override public void cancel() { cancelled = true; }
    }
    public static void main(String[] args) throws Exception {
        var normal = new ProviderBody(3);
        normal.onSubscribe(new Subscription());
        normal.onNext(List.of(ByteBuffer.wrap(new byte[]{1, 2, 3})));
        normal.onComplete();
        if (normal.getBody().toCompletableFuture().get().length != 3) throw new AssertionError("small response failed");

        var oversized = new ProviderBody(3);
        var subscription = new Subscription();
        oversized.onSubscribe(subscription);
        oversized.onNext(List.of(ByteBuffer.wrap(new byte[]{1, 2}), ByteBuffer.wrap(new byte[]{3, 4})));
        try {
            oversized.getBody().toCompletableFuture().get();
            throw new AssertionError("size limit not enforced");
        } catch (ExecutionException expected) {
            if (!subscription.cancelled) throw new AssertionError("upstream not cancelled");
        }
        System.out.println("Java provider body: small response accepted, oversized response cancelled.");
    }
}
