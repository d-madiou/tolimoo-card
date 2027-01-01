-- Approving an order that was refused by mistake leaves its own audit entry.
DROP TRIGGER decided;
CREATE TRIGGER decided AFTER UPDATE OF status ON orders
WHEN NEW.status IN ('approuvee','refusee') BEGIN
 INSERT INTO audit(code,action,revision) VALUES(
  NEW.code,
  CASE WHEN OLD.status='refusee' AND NEW.status='approuvee' THEN 'refus_annule' ELSE NEW.status END,
  NEW.revision
 );
END;
