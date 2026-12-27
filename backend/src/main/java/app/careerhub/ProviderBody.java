package app.careerhub;

import java.io.IOException;
import java.net.http.HttpResponse;
import java.nio.ByteBuffer;
import java.util.List;
import java.util.concurrent.CompletionStage;
import java.util.concurrent.Flow;

/** Stop consuming a provider body before buffering more than the stated application limit. */
final class ProviderBody implements HttpResponse.BodySubscriber<byte[]> {
    private final HttpResponse.BodySubscriber<byte[]> delegate = HttpResponse.BodySubscribers.ofByteArray();
    private final long maximum;
    private long received;
    private Flow.Subscription upstream;
    private boolean done;

    ProviderBody(long maximum) { this.maximum = maximum; }

    @Override public CompletionStage<byte[]> getBody() { return delegate.getBody(); }

    @Override public void onSubscribe(Flow.Subscription subscription) {
        upstream = subscription;
        delegate.onSubscribe(subscription);
    }

    @Override public void onNext(List<ByteBuffer> chunks) {
        if (done) return;
        for (ByteBuffer chunk : chunks) {
            received += chunk.remaining();
            if (received > maximum) {
                done = true;
                upstream.cancel();
                delegate.onError(new IOException("Provider response too large"));
                return;
            }
        }
        delegate.onNext(chunks);
    }

    @Override public void onError(Throwable failure) {
        if (!done) {
            done = true;
            delegate.onError(failure);
        }
    }

    @Override public void onComplete() {
        if (!done) {
            done = true;
            delegate.onComplete();
        }
    }
}
