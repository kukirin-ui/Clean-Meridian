import com.meridian.core.data.PortRules;
import java.io.BufferedReader;
import java.io.InputStreamReader;

/* tests/portparity.js: one case per line "op<TAB>port<TAB>app<TAB>json" -> "ok" or "no<TAB>why" from Core's own rules. */
public class PortParity {
    public static void main(String[] a) throws Exception {
        BufferedReader r = new BufferedReader(new InputStreamReader(System.in, "UTF-8"));
        String line;
        while ((line = r.readLine()) != null) {
            String[] f = line.split("\t", -1);
            String why = PortRules.check(f[0], f[1], f[2].isEmpty() ? null : f[2], f[3].isEmpty() ? null : f[3]);
            System.out.println(why == null ? "ok" : "no\t" + why);
        }
    }
}
