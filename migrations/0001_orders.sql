CREATE TABLE orders (
 code TEXT PRIMARY KEY,
 nonce TEXT NOT NULL UNIQUE,
 phone TEXT NOT NULL,
 template TEXT NOT NULL,
 details TEXT NOT NULL,
 amount INTEGER NOT NULL CHECK(amount>0),
 status TEXT NOT NULL DEFAULT 'en_attente_paiement'
   CHECK(status IN ('en_attente_paiement','a_verifier','approuvee','refusee')),
 reason TEXT,
 created INTEGER NOT NULL DEFAULT (unixepoch()),
 approved INTEGER,
 revision INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX by_date ON orders(created DESC);
CREATE INDEX by_status ON orders(status,created DESC);
CREATE TABLE payments(
 operator TEXT NOT NULL CHECK(operator IN ('orange','mtn')),
 reference TEXT NOT NULL,
 code TEXT NOT NULL REFERENCES orders(code),
 submitted INTEGER NOT NULL DEFAULT (unixepoch()),
 PRIMARY KEY(operator,reference)
);
CREATE INDEX by_order ON payments(code);
CREATE TABLE audit(
 code TEXT NOT NULL REFERENCES orders(code),
 action TEXT NOT NULL,
 at INTEGER NOT NULL DEFAULT (unixepoch()),
 revision INTEGER NOT NULL,
 UNIQUE(code,revision)
);
-- A submission and the change of state always commit together.
CREATE TRIGGER submitted AFTER INSERT ON payments BEGIN
 UPDATE orders SET status='a_verifier',reason=NULL,revision=revision+1 WHERE code=NEW.code;
END;
CREATE TRIGGER decided AFTER UPDATE OF status ON orders
WHEN NEW.status IN ('approuvee','refusee') BEGIN
 INSERT INTO audit(code,action,revision) VALUES(NEW.code,NEW.status,NEW.revision);
END;
CREATE TRIGGER corrected AFTER UPDATE OF details ON orders BEGIN
 INSERT INTO audit(code,action,revision) VALUES(NEW.code,'correction',NEW.revision);
END;
CREATE TABLE attempts (bucket TEXT PRIMARY KEY, expires INTEGER NOT NULL, hits INTEGER NOT NULL);
CREATE INDEX attempts_expiry ON attempts(expires);
