package ro.bingoai.garaj.masina;

import android.content.Intent;
import android.net.Uri;
import androidx.annotation.NonNull;
import androidx.car.app.CarAppService;
import androidx.car.app.CarContext;
import androidx.car.app.CarToast;
import androidx.car.app.Screen;
import androidx.car.app.Session;
import androidx.car.app.model.Action;
import androidx.car.app.model.ItemList;
import androidx.car.app.model.ListTemplate;
import androidx.car.app.model.Row;
import androidx.car.app.model.Template;
import androidx.car.app.validation.HostValidator;

/** Aceeași interfață POI pentru proiecție și Automotive OS. Fără acces la WebView sau la profil. */
public final class ServiceAuto extends CarAppService {
    @Override @NonNull
    public HostValidator createHostValidator() {
        return new HostValidator.Builder(this)
            .addAllowedHosts(androidx.car.app.R.array.hosts_allowlist_sample)
            .build();
    }

    @Override @NonNull
    public Session onCreateSession() {
        return new Session() {
            @Override @NonNull
            public Screen onCreateScreen(@NonNull Intent intent) {
                return new Puncte(getCarContext());
            }
        };
    }

    static final class Puncte extends Screen {
        Puncte(CarContext context) { super(context); }

        private void cauta(String query) {
            Uri geo = Uri.parse("geo:0,0?q=" + Uri.encode(query).replace("%20", "+"));
            try {
                getCarContext().startCarApp(new Intent(CarContext.ACTION_NAVIGATE, geo));
            } catch (RuntimeException unavailable) {
                CarToast.makeText(getCarContext(), "Navigația nu este disponibilă.", CarToast.LENGTH_LONG).show();
            }
        }

        private Row punct(String label, String query) {
            return new Row.Builder().setTitle(label).setOnClickListener(() -> cauta(query)).build();
        }

        @Override @NonNull
        public Template onGetTemplate() {
            ItemList list = new ItemList.Builder()
                .addItem(punct("Service auto", "service auto"))
                .addItem(punct("Vulcanizare", "vulcanizare"))
                .addItem(punct("Benzinărie", "benzinărie"))
                .addItem(punct("Stație de încărcare", "stație de încărcare auto"))
                .build();
            return new ListTemplate.Builder().setTitle("BINGO • Caută pe hartă")
                .setHeaderAction(Action.APP_ICON).setSingleList(list).build();
        }
    }
}
